import { Injectable, NotFoundException, Inject, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Employee } from './schemas/employee.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectModel('Employee') private model: Model<Employee>,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  /**
   * This serevice is to create the entry of employees and accessed by admin and super admin.
   */
  async create(dto: { name: string; email: string; password: string }) {

    const email = dto.email.toLowerCase();
    const exists = await this.model.exists({ email });
    if (exists) throw new ConflictException('email already exists');

    const hashed = await bcrypt.hash(dto.password, 10);
    const created = await this.model.create({ ...dto, password: hashed });
    await this.cache.del('employees:all'); // invalidate
    return created;
  }

  /**
   * This serevice function is to get all the employees and accessed by admin and super admin.
   */
  async findAll() {
    const cached = await this.cache.get('employees:all');
    if (cached) return cached;
    const all = await this.model.find().lean();
    await this.cache.set('employees:all', all, 60);
    return all;
  }

  /**
   * This serevice is to get specific employee by id and accessed by admin and super admin.
   */
  async findOne(id: string) {
    const doc = await this.model.findById(id);
    if (!doc) throw new NotFoundException('Employee not found');
    return doc;
  }

  /**
   * This serevice is to update the specific entry of employee and accessed by admin and super admin.
   */
  async update(id: string, dto: Partial<{ name: string; email: string; password: string }>) {
    
    if (dto.email) {
      const email = dto.email.toLowerCase();
      const exists = await this.model.exists({ email, _id: { $ne: id } });
      if (exists) throw new ConflictException('email already exists');
      dto.email = email;
    }

    if (dto.password) dto.password = await bcrypt.hash(dto.password, 10);
    const updated = await this.model.findByIdAndUpdate(id, dto, { new: true });
    if (!updated) throw new NotFoundException('Employee not found');
    await this.cache.del('employees:all');
    return updated;
  }

  /**
   * This serevice is to delete the entry of employee and accessed by admin and super admin.
   */
  async remove(id: string) {
    const res = await this.model.findByIdAndDelete(id);
    if (!res) throw new NotFoundException('Employee not found');
    await this.cache.del('employees:all');
    return { deleted: true };
  }
}
