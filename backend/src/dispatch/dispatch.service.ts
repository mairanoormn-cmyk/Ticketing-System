import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DispatchComplaintDto } from './dto/dispatch-complaint.dto';
import { Complaint, Status } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class DispatchService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async dispatch(
    complaintId: string,
    dto: DispatchComplaintDto,
    handledById: string,
  ): Promise<Complaint> {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    if (!complaint) {
      throw new NotFoundException(`Complaint with ID "${complaintId}" not found`);
    }

    const updatedComplaint = await this.prisma.$transaction(async (tx) => {
      const result = await tx.complaint.update({
        where: { id: complaintId },
        data: {
          dispatchedTo: dto.dispatchedTo,
          handledById: handledById,
          status: Status.ACKNOWLEDGED,
        },
      });

      await tx.complaintUpdate.create({
        data: {
          complaintId: complaintId,
          handledById: handledById,
          comment: `Complaint dispatched to ${dto.dispatchedTo}`,
          status: Status.ACKNOWLEDGED,
        },
      });

      return result;
    });

    // Notify complainant after successful transaction resolution
    await this.notificationsService.createNotification(
      complaintId,
      'COMPLAINANT',
      `Your complaint has been acknowledged and dispatched to ${dto.dispatchedTo}.`,
    );

    return updatedComplaint;
  }
}
