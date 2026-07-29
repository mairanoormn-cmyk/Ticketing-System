import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { HistoryService } from './history.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('history')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.IT_STAFF)
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Get('search')
  async searchHistory(@Query('q') query: string) {
    return this.historyService.searchHistory(query || '');
  }

  @Get()
  async getAllHistory(
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('block') block?: string,
  ) {
    return this.historyService.getAllHistory({ status, category, block });
  }

  @Get(':id')
  async getComplaintHistoryById(@Param('id') id: string) {
    return this.historyService.getComplaintHistoryById(id);
  }
}
