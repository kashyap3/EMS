import { Controller, Get, Query, Res, UseGuards, NotFoundException } from '@nestjs/common';
import type { Response } from 'express';
import { AttendanceService } from '../attendance/attendance.service';
import { ReportService } from './report.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportController {
  constructor(private attendance: AttendanceService, private report: ReportService) {}

  @Get('attendance')
@Roles(Role.SUPER_ADMIN, Role.ADMIN)
async attendanceCsv(
  @Query('employee') employee: string,
  @Query('from') from: string,
  @Query('to') to: string,
  @Res() res: Response
) {
  const rows = await this.attendance.findAll({ employee, from, to });

  if (rows.length == 0) throw new NotFoundException();
  const csv = this.report.toCsv(rows.map(r => ({
    employee: (r as any).employee?.email || (r as any).employee,
    punchIn: r.punchIn,
    punchOut: r.punchOut || ''
  })));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="attendance.csv"');
  return res.send(csv);
}
}