import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';

const MONGO_CONNECTION_FAILED = 'MONGO_CONNECTION_FAILED';
const logger = new Logger('DatabaseModule');

const getSafeConnection = (connection: Connection): Connection => {
  void connection.asPromise().catch((error: unknown) => {
    logger.error(`${MONGO_CONNECTION_FAILED} ${error instanceof Error ? error.message : String(error)}`);
  });
  return connection;
};

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('MONGODB_URI'),
        lazyConnection: true,
        connectionFactory: getSafeConnection,
      }),
    }),
  ],
})
export class DatabaseModule {}
