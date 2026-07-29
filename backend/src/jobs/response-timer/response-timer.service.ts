import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../../notifications/notifications.service';
import { Interval } from '@nestjs/schedule';
import { Status } from '@prisma/client';

@Injectable()
export class ResponseTimerService {
  private readonly logger = new Logger(ResponseTimerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  @Interval(60000)
  async handleExpiredComplaints() {
    this.logger.log('Checking for expired, unacknowledged complaints...');
    const now = new Date();

    try {
      const expiredComplaints = await this.prisma.complaint.findMany({
        where: {
          status: Status.NEW,
          timerExpiresAt: {
            lte: now,
          },
        },
      });

      if (expiredComplaints.length === 0) {
        return;
      }

      this.logger.log(`Found ${expiredComplaints.length} expired complaints. Escalating...`);

      const admin = await this.prisma.user.findFirst({
        where: { role: 'ADMIN' },
      });

      for (const complaint of expiredComplaints) {
        await this.prisma.$transaction(async (tx) => {
          await tx.complaint.update({
            where: { id: complaint.id },
            data: {
              status: Status.ESCALATED,
            },
          });

          if (admin) {
            await tx.complaintUpdate.create({
              data: {
                complaintId: complaint.id,
                handledById: admin.id,
                comment: 'System Escalation: Response timer expired without acknowledgment.',
                status: Status.ESCALATED,
              },
            });
          }
        });

        // Trigger notifications
        await this.notificationsService.createNotification(
          complaint.id,
          'COMPLAINANT',
          'We apologize. Your complaint has not been acknowledged within the expected time frame and has been escalated for immediate review.',
        );

        await this.notificationsService.createNotification(
          complaint.id,
          'IT_STAFF',
          `Urgent Escalation: Complaint ID "${complaint.id}" response timer has expired unacknowledged. Immediate action is required.`,
        );
      }
    } catch (error) {
      this.logger.error('Error processing expired complaints', error);
    }
  }
}
