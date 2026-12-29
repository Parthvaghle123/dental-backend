import {
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { MedicineDto } from './create-prescription.dto';

export class CreateTreatmentPrescriptionDto {
  @IsUUID()
  procedure_id: string;

  @IsOptional()
  @IsString()
  advice?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'At least one medicine is required.' })
  @ValidateNested({ each: true })
  @Type(() => MedicineDto)
  medicines: MedicineDto[];
}
