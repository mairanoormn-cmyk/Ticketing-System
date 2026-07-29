import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { Complaint } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { PriorityLevel } from '../common/enums/rank-priority.enum';

@Injectable()
export class ComplaintsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async create(dto: CreateComplaintDto): Promise<Complaint> {
    let id = '';
    let exists = true;
    let attempts = 0;

    // Retry loop to guarantee unique ID
    while (exists && attempts < 5) {
      const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      id = `COMP-${dateStr}-${randomSuffix}`;

      const existing = await this.prisma.complaint.findUnique({
        where: { id },
      });
      exists = !!existing;
      attempts++;
    }

    if (exists) {
      throw new InternalServerErrorException('Failed to generate a unique complaint ID');
    }

    // Map rank to priority level enum value for labeling
    let priorityLevel = PriorityLevel.LOW;
    switch (dto.rank) {
      case 22:
        priorityLevel = PriorityLevel.CRITICAL;
        break;
      case 21:
        priorityLevel = PriorityLevel.HIGH;
        break;
      case 20:
        priorityLevel = PriorityLevel.MEDIUM;
        break;
      case 19:
        priorityLevel = PriorityLevel.LOW;
        break;
    }

    // Flat default response timer (in minutes) from environment/configuration
    const timerMinutes = this.configService.get<number>('complaint.timerMinutes') || 10;
    const timerExpiresAt = new Date();
    timerExpiresAt.setMinutes(timerExpiresAt.getMinutes() + timerMinutes);

    return this.prisma.complaint.create({
      data: {
        id,
        category: dto.category,
        roomNo: dto.roomNo,
        block: dto.block,
        rank: dto.rank,
        priorityLevel,
        contactMethod: dto.contactMethod,
        contactNumber: dto.contactNumber,
        timerExpiresAt,
        status: 'NEW',
      },
    });
  }
}
