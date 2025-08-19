import { IsISO8601, IsMongoId, IsOptional } from 'class-validator';

export class AttendanceFilterDto {
  @IsOptional() @IsMongoId() employee?: string;
  @IsOptional() @IsISO8601() from?: string;
  @IsOptional() @IsISO8601() to?: string;
}
