import { Module } from '@nestjs/common';
import { ResponseTimerService } from './response-timer/response-timer.service';
import { NotificationDispatcherService } from './notification-dispatcher/notification-dispatcher.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [NotificationsModule, ScheduleModule],
  providers: [ResponseTimerService, NotificationDispatcherService],
  exports: [ResponseTimerService, NotificationDispatcherService],
})
export class JobsModule {}
