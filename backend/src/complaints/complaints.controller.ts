import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';

@Controller('complaints')
export class ComplaintsController {
  constructor(private readonly complaintsService: ComplaintsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createComplaintDto: CreateComplaintDto) {
    // Public endpoint (no auth guard)
    return this.complaintsService.create(createComplaintDto);
  }
}
