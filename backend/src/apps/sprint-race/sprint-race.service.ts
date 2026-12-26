import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SprintGroup } from './schemas/sprint-group.schema.js';
import { SprintMember } from './schemas/sprint-member.schema.js';
import { GROUP_CODE_CREATE_ATTEMPTS, MONGO_DUPLICATE_KEY_CODE, RUNNING_TTL_MS } from './constants/sprint-race.constants.js';
import { SprintRaceErrorCode } from './constants/error-codes.js';
import { getGroupOutput, getRandomGroupCode } from './sprint-race.mapper.js';
import type { GroupOutput, MemberEntry, StoredMember } from './domain/sprint-race.js';

const getIsDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === MONGO_DUPLICATE_KEY_CODE;

@Injectable()
export class SprintRaceService {
  constructor(
    @InjectModel(SprintGroup.name) private readonly groupModel: Model<SprintGroup>,
    @InjectModel(SprintMember.name) private readonly memberModel: Model<SprintMember>,
  ) {}

  async setGroup(deviceUuid: string, entry: MemberEntry): Promise<GroupOutput> {
    const code = await this.getCreatedGroupCode(deviceUuid, GROUP_CODE_CREATE_ATTEMPTS);
    return this.setMember(code, deviceUuid, entry);
  }

  async setMember(code: string, deviceUuid: string, entry: MemberEntry): Promise<GroupOutput> {
    await this.getExistingGroup(code);
    const runningUntil = entry.isRunning ? new Date(Date.now() + RUNNING_TTL_MS) : null;
    const bestUpdate = entry.top === null ? {} : { $max: { best: entry.top } };
    await this.memberModel.findOneAndUpdate(
      { groupCode: code, deviceUuid },
      { $set: { name: entry.name, animalId: entry.animalId, runningUntil }, ...bestUpdate },
      { upsert: true },
    );
    return this.getGroup(code, deviceUuid);
  }

  async getGroup(code: string, deviceUuid: string): Promise<GroupOutput> {
    await this.getExistingGroup(code);
    const members = await this.memberModel
      .find({ groupCode: code }, { _id: 0, deviceUuid: 1, name: 1, animalId: 1, best: 1, runningUntil: 1 })
      .lean<StoredMember[]>();
    return getGroupOutput(code, members, deviceUuid, new Date());
  }

  async removeMember(code: string, deviceUuid: string): Promise<undefined> {
    await this.memberModel.deleteOne({ groupCode: code, deviceUuid });
    return undefined;
  }

  private async getExistingGroup(code: string): Promise<SprintGroup> {
    const existingGroup = await this.groupModel.findOne({ code }).lean<SprintGroup>();
    if (!existingGroup) {
      throw new NotFoundException(SprintRaceErrorCode.GROUP_NOT_FOUND);
    }
    return existingGroup;
  }

  private async getCreatedGroupCode(deviceUuid: string, attemptsLeft: number): Promise<string> {
    if (attemptsLeft === 0) {
      throw new ServiceUnavailableException(SprintRaceErrorCode.GROUP_CODE_UNAVAILABLE);
    }
    const code = getRandomGroupCode();
    try {
      await this.groupModel.create({ code, ownerDeviceUuid: deviceUuid });
      return code;
    } catch (error: unknown) {
      if (getIsDuplicateKeyError(error)) {
        return this.getCreatedGroupCode(deviceUuid, attemptsLeft - 1);
      }
      throw error;
    }
  }
}
