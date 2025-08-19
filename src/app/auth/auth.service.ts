import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin } from '../admin/schemas/admin.schema';
import { Employee } from '../employee/schemas/employee.schema';

@Injectable()
export class AuthService {
  constructor(
    private jwt: JwtService,
    @InjectModel('Admin') private adminModel: Model<Admin>,
    @InjectModel('Employee') private empModel: Model<Employee>,
  ) {}

  async validateAndLogin(email: string, password: string) {
    const admin = await this.adminModel.findOne({ email });
    
    if (admin && (await bcrypt.compare(password, admin.password))) {
      const token = await this.jwt.signAsync({ sub: admin.id, kind: 'ADMIN', role: admin.role });
      return { access_token: token };
    }
    const emp = await this.empModel.findOne({ email });
    if (emp && (await bcrypt.compare(password, emp.password))) {
      const token = await this.jwt.signAsync({ sub: emp.id, kind: 'EMP' });
      return { access_token: token };
    }
    throw new UnauthorizedException('Invalid credentials');
  }
}
