import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Attendance } from './schemas/attendance.schema';
import { Model, Types } from 'mongoose';

@Injectable()
export class AttendanceService {
  constructor(@InjectModel('Attendance') private model: Model<Attendance>) {}

  /**
   * This service function is to insert the punchin time and it can be accessed by everyone
   */
  async punchIn(employeeId: string) {
    const emp = new Types.ObjectId(employeeId);
    const open = await this.model.findOne({ employee: emp, $or: [{ punchOut: { $exists: false } }, { punchOut: { $eq: null } }]});
    if (open) throw new BadRequestException('Already punched in');
    return this.model.create({ employee: emp, punchIn: new Date(), punchout: null });
  }

  /**
   * This service function is to insert the punchout time and it can be accessed by everyone
   */
  async punchOut(employeeId: string) {
    const emp = new Types.ObjectId(employeeId);
    const open = await this.model.findOne({ employee: emp, $or: [{ punchOut: { $exists: false } }, { punchOut: { $eq: null } }] });

    if (!open) throw new NotFoundException('No active punch-in');
    open.punchOut = new Date();
    return open.save();
  }

  /**
   * This service function is to fetch the all the details related to specific employee
   */
  async findAll(filter: { employee?: string; from?: string; to?: string }) {
    const q: any = {};
    if (filter.employee) q.employee = new Types.ObjectId(filter.employee);
    if (filter.from || filter.to) {
      q.punchIn = {};
      if (filter.from) q.punchIn.$gte = new Date(filter.from);
      if (filter.to) q.punchIn.$lte = new Date(filter.to);
    }
    return this.model.find(q).populate('employee', 'name email').lean();
  }
}
