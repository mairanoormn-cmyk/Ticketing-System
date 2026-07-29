import { Controller, Get, UseGuards } from '@nestjs/common';
import { PriorityQueueService } from './priority-queue.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('queue')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.IT_STAFF)
export class PriorityQueueController {
  constructor(private readonly queueService: PriorityQueueService) {}

  @Get()
  async getQueue() {
    return this.queueService.getQueue();
  }
}
