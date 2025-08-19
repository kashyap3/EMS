import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Role } from 'src/common/enums/role.enum';

@Schema({ timestamps: true })
export class Admin extends Document {
  @Prop({ required: true }) name: string;
  @Prop({ required: true, unique: true, lowercase: true, index: true }) email: string;
  @Prop({ required: true }) password: string;
  @Prop({ required: true, enum: Role }) role: Role;
}
export const AdminSchema = SchemaFactory.createForClass(Admin);
