import { Controller, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { DispatchService } from './dispatch.service';
import { DispatchComplaintDto } from './dto/dispatch-complaint.dto';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { Request } from 'express';

@Controller('complaints')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.IT_STAFF)
export class DispatchController {
  constructor(private readonly dispatchService: DispatchService) {}

  @Patch(':id/dispatch')
  async dispatch(
    @Param('id') id: string,
    @Body() dto: DispatchComplaintDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    return this.dispatchService.dispatch(id, dto, user.id);
  }
}
