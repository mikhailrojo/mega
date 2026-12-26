import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ForecastService } from '../forecast.service.js';
import { FmiClient } from '../sources/fmi.client.js';
import { PushService } from '../../../push/push.service.js';
import type { PushMessage, PushSubscriptionEntry } from '../../../push/domain/push.js';
import { VIRMALISED_APP_ID } from '../../../apps-registry/apps-registry.constants.js';
import { LOCATION_ROUNDING_STEP, SOURCE_FMI } from '../constants/virmalised.constants.js';
import { VirmalisedErrorCode } from '../constants/error-codes.js';
import type { AuroraStation } from '../domain/source-data.js';
import { getAlertDedupeKey, getAlertMessageText, getNightAlert } from './alert-decision.js';
import { getLiveAlert, getLiveAlertDedupeKey, getLiveAlertMessageText } from './live-alert.js';

type LocatedSubscription = PushSubscriptionEntry & { latitude: number; longitude: number };

const ALERTS_FAILED = 'VIRMALISED_ALERTS_FAILED';
const EVERY_5_MINUTES = '*/5 * * * *';
const NO_STATIONS: AuroraStation[] = [];

const roundCoordinate = (value: number): number => Math.round(value / LOCATION_ROUNDING_STEP) * LOCATION_ROUNDING_STEP;

const getIsLocated = (subscription: PushSubscriptionEntry): subscription is LocatedSubscription =>
  subscription.latitude !== null && subscription.longitude !== null;

const getLocationGroups = (subscriptions: LocatedSubscription[]): LocatedSubscription[][] =>
  [
    ...subscriptions
      .reduce((groups, subscription) => {
        const key = `${roundCoordinate(subscription.latitude)}:${roundCoordinate(subscription.longitude)}`;
        return groups.set(key, [...(groups.get(key) ?? []), subscription]);
      }, new Map<string, LocatedSubscription[]>())
      .values(),
  ];

@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);

  constructor(
    private readonly forecastService: ForecastService,
    private readonly pushService: PushService,
    private readonly fmiClient: FmiClient,
  ) {}

  @Cron(EVERY_5_MINUTES)
  async setAlerts(): Promise<undefined> {
    try {
      const subscriptions = (await this.pushService.getActiveSubscriptions(VIRMALISED_APP_ID)).filter(getIsLocated);
      if (subscriptions.length === 0) {
        return undefined;
      }
      const stations = await this.getAuroraStations();
      const nowMs = Date.now();
      const groupMessages = await Promise.all(getLocationGroups(subscriptions).map((group) => this.getGroupMessages(group, stations, nowMs)));
      await this.pushService.setPushesOnce(VIRMALISED_APP_ID, groupMessages.flat());
    } catch (error) {
      this.logger.error(ALERTS_FAILED, { error: String(error) });
    }
    return undefined;
  }

  private async getAuroraStations(): Promise<AuroraStation[]> {
    try {
      return await this.fmiClient.getAuroraStations();
    } catch (error) {
      this.logger.warn(VirmalisedErrorCode.SOURCE_REQUEST_FAILED, { source: SOURCE_FMI, error: String(error) });
      return NO_STATIONS;
    }
  }

  private async getGroupMessages(group: LocatedSubscription[], stations: AuroraStation[], nowMs: number): Promise<PushMessage[]> {
    const firstSubscription = group.at(0);
    if (!firstSubscription) {
      return [];
    }
    const liveMessages = await this.getLiveMessages(group, firstSubscription, stations, nowMs);
    if (liveMessages.length > 0) {
      return liveMessages;
    }
    const forecast = await this.forecastService.getForecast({ latitude: firstSubscription.latitude, longitude: firstSubscription.longitude });
    const alert = getNightAlert(forecast.nights.at(0), nowMs);
    if (!alert) {
      return [];
    }
    return group.map((subscription) => ({
      deviceUuid: subscription.deviceUuid,
      pushToken: subscription.pushToken,
      dedupeKey: getAlertDedupeKey(alert),
      data: { kind: alert.kind, date: alert.date },
      ...getAlertMessageText(alert, subscription),
    }));
  }

  private async getLiveMessages(
    group: LocatedSubscription[],
    firstSubscription: LocatedSubscription,
    stations: AuroraStation[],
    nowMs: number,
  ): Promise<PushMessage[]> {
    const coordinates = { latitude: firstSubscription.latitude, longitude: firstSubscription.longitude };
    const alert = getLiveAlert(stations, { coordinates, cloudCover: await this.forecastService.getCloudCover(coordinates, nowMs), nowMs });
    if (!alert) {
      return [];
    }
    return group.map((subscription) => ({
      deviceUuid: subscription.deviceUuid,
      pushToken: subscription.pushToken,
      dedupeKey: getLiveAlertDedupeKey(alert),
      data: { kind: 'live', date: alert.date, station: alert.stationName },
      ...getLiveAlertMessageText(alert, subscription),
    }));
  }
}
