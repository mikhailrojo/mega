import { Controller, Get, Header, Param, StreamableFile, UseGuards } from '@nestjs/common';
import { createReadStream } from 'node:fs';
import { TracksService } from './tracks.service.js';
import type { TrackOutput } from './domain/track.js';
import { AppIdGuard } from '../../common/guards/app-id.guard.js';
import { AppScope } from '../../common/guards/app-scope.decorator.js';
import { ARKA_APP_ID } from '../../apps-registry/apps-registry.constants.js';

const WAV_CONTENT_TYPE = 'audio/wav';
const AUDIO_CACHE_CONTROL = 'public, max-age=86400';

@Controller(`apps/${ARKA_APP_ID}/tracks`)
@AppScope(ARKA_APP_ID)
@UseGuards(AppIdGuard)
export class TracksController {
  constructor(private readonly tracksService: TracksService) {}

  @Get()
  getTracks(): TrackOutput[] {
    return this.tracksService.getTracks();
  }

  @Get(':trackId/audio')
  @Header('Content-Type', WAV_CONTENT_TYPE)
  @Header('Cache-Control', AUDIO_CACHE_CONTROL)
  getTrackAudio(@Param('trackId') trackId: string): StreamableFile {
    return new StreamableFile(createReadStream(this.tracksService.getTrackFilePath(trackId)));
  }
}
