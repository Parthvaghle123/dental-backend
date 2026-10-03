import { IsString, IsOptional, IsUUID } from 'class-validator';

export class UpdatePatientMedicalConditionDto {
  @IsUUID()
  @IsOptional()
  condition_id?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
