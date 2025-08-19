import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { AttendanceFilterDto } from './dto/attendance-filter.dto';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(private readonly svc: AttendanceService) {}

  @Post('punch-in')
  @Roles(Role.EMPLOYEE, Role.ADMIN, Role.SUPER_ADMIN)
  async punchIn(@Req() req: any) {
    return this.svc.punchIn(req.user.sub);
  }

  @Post('punch-out')
  @Roles(Role.EMPLOYEE, Role.ADMIN, Role.SUPER_ADMIN)
  async punchOut(@Req() req: any) {
    return this.svc.punchOut(req.user.sub);
  }

  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async list(@Query() q: AttendanceFilterDto, @Req() req: any) {
    return this.svc.findAll(q);
  }
}
