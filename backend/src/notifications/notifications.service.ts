import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Notification } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createNotification(
    complaintId: string,
    recipientType: 'COMPLAINANT' | 'IT_STAFF',
    message: string,
  ): Promise<Notification> {
    return this.prisma.notification.create({
      data: {
        complaintId,
        recipientType,
        message,
      },
    });
  }

  async getNotificationsForComplaint(complaintId: string): Promise<Notification[]> {
    return this.prisma.notification.findMany({
      where: { complaintId },
      orderBy: { sentAt: 'asc' },
    });
  }

  async markAsRead(notificationId: string): Promise<Notification> {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID "${notificationId}" not found`);
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }
}
