import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin } from './schemas/admin.schema';
import * as bcrypt from 'bcryptjs';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Admin.name) private readonly model: Model<Admin>,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  /**
   * This serevice is to create the entry of admin and only accessed by Super admin
   */
  async create(dto: { name: string; email: string; password: string; role: string }) {
    
    const email = dto.email.toLowerCase();
    const exists = await this.model.exists({ email });
    if (exists) throw new ConflictException('email already exists');

    const hashed = await bcrypt.hash(dto.password, 10);
    const created = await this.model.create({ ...dto, password: hashed });
    await this.cache.del('admins:all');
    return created;
  }

  /**
   * This service will give the list of admin and only access by super admin.
   */
  async findAll() {
    const cached = await this.cache.get('admins:all');
    if (cached) return cached;
    const admins = await this.model.find().lean();
    await this.cache.set('admins:all', admins, 60);
    return admins;
  }

  /**
   * This service fundtion is to get the specific entry of admin and only accessed by super admin
   */
  async findOne(id: string) {
    const admin = await this.model.findById(id);
    if (!admin) throw new NotFoundException('Admin not found');
    return admin;
  }

  /**
   * This service will update the details of admin and only accessed by super admin
   */
  async update(id: string, dto: Partial<{ name: string; email: string; password: string; role: string }>) {

    if (dto.email) {
      const email = dto.email.toLowerCase();
      const exists = await this.model.exists({ email, _id: { $ne: id } });
      if (exists) throw new ConflictException('email already exists');
      dto.email = email;
    }

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }
    const updated = await this.model.findByIdAndUpdate(id, dto, { new: true });
    if (!updated) throw new NotFoundException('Admin not found');
    await this.cache.del('admins:all');
    return updated;
  }

  /**
   * This fuction is to remove the entry of admin and only accessed by Super admin.
   */
  async remove(id: string) {
    const res = await this.model.findByIdAndDelete(id);
    if (!res) throw new NotFoundException('Admin not found');
    await this.cache.del('admins:all');
    return { deleted: true };
  }
}
