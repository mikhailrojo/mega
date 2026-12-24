import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ForecastService } from '../forecast.service.js';
import { PushService } from '../../../push/push.service.js';
import type { PushMessage, PushSubscriptionEntry } from '../../../push/domain/push.js';
import { VIRMALISED_APP_ID } from '../../../apps-registry/apps-registry.constants.js';
import { LOCATION_ROUNDING_STEP } from '../constants/virmalised.constants.js';
import { getAlertDedupeKey, getAlertMessageText, getNightAlert } from './alert-decision.js';

type LocatedSubscription = PushSubscriptionEntry & { latitude: number; longitude: number };

const ALERTS_FAILED = 'VIRMALISED_ALERTS_FAILED';
const EVERY_15_MINUTES = '*/15 * * * *';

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
  ) {}

  @Cron(EVERY_15_MINUTES)
  async setAlerts(): Promise<undefined> {
    try {
      const subscriptions = (await this.pushService.getActiveSubscriptions(VIRMALISED_APP_ID)).filter(getIsLocated);
      const groupMessages = await Promise.all(getLocationGroups(subscriptions).map((group) => this.getGroupMessages(group, Date.now())));
      await this.pushService.setPushesOnce(VIRMALISED_APP_ID, groupMessages.flat());
    } catch (error) {
      this.logger.error(ALERTS_FAILED, { error: String(error) });
    }
    return undefined;
  }

  private async getGroupMessages(group: LocatedSubscription[], nowMs: number): Promise<PushMessage[]> {
    const firstSubscription = group.at(0);
    if (!firstSubscription) {
      return [];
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
}
