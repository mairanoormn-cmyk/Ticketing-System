import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class NotificationDispatcherService {
  constructor(private prisma: PrismaService) {}
  // TODO: Add notification queue dispatcher tasks
}
