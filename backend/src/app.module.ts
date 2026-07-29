import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import configuration from './config/configuration';
import { validationSchema } from './config/validation.schema';
import { throttlerConfig } from './config/throttler.config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ComplaintsModule } from './complaints/complaints.module';
import { PriorityQueueModule } from './priority-queue/priority-queue.module';
import { DispatchModule } from './dispatch/dispatch.module';
import { UsersModule } from './users/users.module';
import { HistoryModule } from './history/history.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { NotificationsModule } from './notifications/notifications.module';
import { JobsModule } from './jobs/jobs.module';
import { GatewayModule } from './gateway/gateway.module';
import { SessionsModule } from './sessions/sessions.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
    }),
    ThrottlerModule.forRoot(throttlerConfig),
    PrismaModule,
    AuthModule,
    ComplaintsModule,
    PriorityQueueModule,
    DispatchModule,
    UsersModule,
    HistoryModule,
    AnalyticsModule,
    NotificationsModule,
    JobsModule,
    GatewayModule,
    SessionsModule,
  ],
})
export class AppModule {}
