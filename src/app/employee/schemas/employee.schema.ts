import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Employee extends Document {
  @Prop({ required: true }) name: string;
  @Prop({ required: true, unique: true, lowercase: true, index: true }) email: string;
  @Prop({ required: true }) password: string; // hashed
}
export const EmployeeSchema = SchemaFactory.createForClass(Employee);
