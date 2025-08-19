import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Attendance extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Employee', required: true }) employee: Types.ObjectId;
  @Prop({ required: true }) punchIn: Date;
  @Prop() punchOut?: Date;
}
export const AttendanceSchema = SchemaFactory.createForClass(Attendance);
