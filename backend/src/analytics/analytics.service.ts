import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Status } from '@prisma/client';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [totalReceived, totalResolved, totalDelayed, totalPending] = await Promise.all([
      this.prisma.complaint.count(),
      this.prisma.complaint.count({
        where: { status: { in: [Status.RESOLVED, Status.CLOSED] } },
      }),
      this.prisma.complaint.count({
        where: { status: Status.ESCALATED },
      }),
      this.prisma.complaint.count({
        where: { status: { in: [Status.NEW, Status.ACKNOWLEDGED, Status.IN_PROGRESS] } },
      }),
    ]);

    return {
      totalReceived,
      totalResolved,
      totalDelayed,
      totalPending,
    };
  }

  async getPerformanceForStaff(staffId: string) {
    const [handled, resolved, delayed] = await Promise.all([
      this.prisma.complaint.count({
        where: { handledById: staffId },
      }),
      this.prisma.complaint.count({
        where: {
          handledById: staffId,
          status: { in: [Status.RESOLVED, Status.CLOSED] },
        },
      }),
      this.prisma.complaint.count({
        where: {
          handledById: staffId,
          status: Status.ESCALATED,
        },
      }),
    ]);

    return {
      complaintsHandled: handled,
      complaintsResolved: resolved,
      complaintsDelayed: delayed,
    };
  }

  async getStaffPerformance() {
    const users = await this.prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'IT_STAFF'] } },
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    });

    return Promise.all(
      users.map(async (user) => {
        const performance = await this.getPerformanceForStaff(user.id);
        return {
          staffId: user.id,
          fullName: user.fullName,
          email: user.email,
          ...performance,
        };
      })
    );
  }

  async getVipAnalytics() {
    const [vipReceived, vipHandled, vipPending] = await Promise.all([
      this.prisma.complaint.count({
        where: { rank: { gte: 21 } },
      }),
      this.prisma.complaint.count({
        where: {
          rank: { gte: 21 },
          status: { in: [Status.RESOLVED, Status.CLOSED] },
        },
      }),
      this.prisma.complaint.count({
        where: {
          rank: { gte: 21 },
          status: { notIn: [Status.RESOLVED, Status.CLOSED] },
        },
      }),
    ]);

    return {
      vipReceived,
      vipHandled,
      vipPending,
    };
  }
}
