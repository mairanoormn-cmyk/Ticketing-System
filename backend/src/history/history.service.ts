import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Complaint, Status, Category } from '@prisma/client';

@Injectable()
export class HistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllHistory(filters?: { status?: string; category?: string; block?: string }): Promise<Complaint[]> {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status as Status;
    }
    if (filters?.category) {
      where.category = filters.category as Category;
    }
    if (filters?.block) {
      where.block = {
        equals: filters.block,
        mode: 'insensitive',
      };
    }

    return this.prisma.complaint.findMany({
      where,
      include: {
        updates: {
          orderBy: {
            updateDate: 'asc',
          },
          include: {
            handledBy: {
              select: {
                fullName: true,
                email: true,
              },
            },
          },
        },
        handledBy: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        submittedAt: 'desc',
      },
    });
  }

  async getComplaintHistoryById(complaintId: string): Promise<Complaint> {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        updates: {
          orderBy: {
            updateDate: 'asc',
          },
          include: {
            handledBy: {
              select: {
                fullName: true,
              },
            },
          },
        },
        handledBy: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!complaint) {
      throw new NotFoundException(`Complaint with ID "${complaintId}" not found`);
    }

    return complaint;
  }

  async searchHistory(query: string): Promise<Complaint[]> {
    return this.prisma.complaint.findMany({
      where: {
        OR: [
          {
            id: {
              contains: query,
              mode: 'insensitive',
            },
          },
          {
            roomNo: {
              contains: query,
              mode: 'insensitive',
            },
          },
          {
            dispatchedTo: {
              contains: query,
              mode: 'insensitive',
            },
          },
        ],
      },
      include: {
        updates: {
          orderBy: {
            updateDate: 'asc',
          },
          include: {
            handledBy: {
              select: {
                fullName: true,
              },
            },
          },
        },
        handledBy: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        submittedAt: 'desc',
      },
    });
  }
}
