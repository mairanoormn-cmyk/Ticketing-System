import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Complaint, Status } from '@prisma/client';

@Injectable()
export class PriorityQueueService {
  constructor(private prisma: PrismaService) {}

  async getQueue(): Promise<Complaint[]> {
    return this.prisma.complaint.findMany({
      where: {
        status: {
          notIn: [Status.RESOLVED, Status.CLOSED],
        },
      },
      orderBy: [
        { rank: 'desc' },
        { submittedAt: 'asc' },
      ],
      include: {
        handledBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }
}
