import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { join, resolve } from 'node:path';
import { TRACKS } from './constants/tracks.js';
import { getTrackFileName, getTrackOutput } from './tracks.mapper.js';
import type { TrackOutput } from './domain/track.js';
import { ErrorCode } from '../../common/constants/error-codes.js';
import { ARKA_APP_ID } from '../../apps-registry/apps-registry.constants.js';

const TRACKS_SUBDIRECTORY = 'tracks';

@Injectable()
export class TracksService {
  constructor(private readonly configService: ConfigService) {}

  getTracks(): TrackOutput[] {
    return TRACKS.map(getTrackOutput);
  }

  getTrackFilePath(trackId: string): string {
    const track = TRACKS.find((candidate) => candidate.trackId === trackId);
    if (!track) {
      throw new NotFoundException(ErrorCode.TRACK_NOT_FOUND);
    }
    return join(
      resolve(this.configService.getOrThrow<string>('ASSETS_DIR')),
      'apps',
      ARKA_APP_ID,
      TRACKS_SUBDIRECTORY,
      getTrackFileName(track.trackId),
    );
  }
}
