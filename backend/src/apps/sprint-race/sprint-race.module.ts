import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SprintRaceController } from './sprint-race.controller.js';
import { SprintRaceService } from './sprint-race.service.js';
import { SprintGroup, SprintGroupSchema } from './schemas/sprint-group.schema.js';
import { SprintMember, SprintMemberSchema } from './schemas/sprint-member.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SprintGroup.name, schema: SprintGroupSchema },
      { name: SprintMember.name, schema: SprintMemberSchema },
    ]),
  ],
  controllers: [SprintRaceController],
  providers: [SprintRaceService],
})
export class SprintRaceModule {}
