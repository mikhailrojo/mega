import { BadRequestException, Body, Controller, Delete, Get, Headers, HttpCode, HttpStatus, Param, Post, Put, UseGuards } from '@nestjs/common';
import { SprintRaceService } from './sprint-race.service.js';
import { getMemberResult } from './sprint-race.validation.js';
import { SprintRaceErrorCode } from './constants/error-codes.js';
import type { GroupOutput, MemberEntry, MemberInput } from './domain/sprint-race.js';
import { AppIdGuard } from '../../common/guards/app-id.guard.js';
import { AppScope } from '../../common/guards/app-scope.decorator.js';
import { DEVICE_UUID_HEADER } from '../../common/constants/headers.js';
import { SPRINT_RACE_APP_ID } from '../../apps-registry/apps-registry.constants.js';

type LeaveOutput = {
  left: boolean;
};

type ClosedInput = {
  isClosed?: unknown;
};

const getMemberEntry = (input: MemberInput | undefined): MemberEntry => {
  const memberResult = getMemberResult(input ?? {});
  if ('errorCode' in memberResult) {
    throw new BadRequestException(memberResult.errorCode);
  }
  return memberResult.entry;
};

@Controller(`apps/${SPRINT_RACE_APP_ID}/groups`)
@AppScope(SPRINT_RACE_APP_ID)
@UseGuards(AppIdGuard)
export class SprintRaceController {
  constructor(private readonly sprintRaceService: SprintRaceService) {}

  @Post()
  setGroup(@Body() input: MemberInput, @Headers(DEVICE_UUID_HEADER) deviceUuid: string): Promise<GroupOutput> {
    return this.sprintRaceService.setGroup(deviceUuid, getMemberEntry(input));
  }

  @Get(':code')
  getGroup(@Param('code') code: string, @Headers(DEVICE_UUID_HEADER) deviceUuid: string): Promise<GroupOutput> {
    return this.sprintRaceService.getGroup(code, deviceUuid);
  }

  @Put(':code/members/me')
  setMember(@Param('code') code: string, @Body() input: MemberInput, @Headers(DEVICE_UUID_HEADER) deviceUuid: string): Promise<GroupOutput> {
    return this.sprintRaceService.setMember(code, deviceUuid, getMemberEntry(input));
  }

  @Put(':code/closed')
  setGroupClosed(@Param('code') code: string, @Body() input: ClosedInput | undefined, @Headers(DEVICE_UUID_HEADER) deviceUuid: string): Promise<GroupOutput> {
    if (typeof input?.isClosed !== 'boolean') {
      throw new BadRequestException(SprintRaceErrorCode.GROUP_CLOSED_INVALID);
    }
    return this.sprintRaceService.setGroupClosed(code, deviceUuid, input.isClosed);
  }

  @Delete(':code/members/me')
  @HttpCode(HttpStatus.OK)
  async removeMember(@Param('code') code: string, @Headers(DEVICE_UUID_HEADER) deviceUuid: string): Promise<LeaveOutput> {
    await this.sprintRaceService.removeMember(code, deviceUuid);
    return { left: true };
  }
}
