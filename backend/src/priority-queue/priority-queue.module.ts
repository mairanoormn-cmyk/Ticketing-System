import { Module } from '@nestjs/common';
import { PriorityQueueService } from './priority-queue.service';
import { PriorityQueueController } from './priority-queue.controller';

@Module({
  providers: [PriorityQueueService],
  controllers: [PriorityQueueController],
})
export class PriorityQueueModule {}
