import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class UpdateProcedureInstructionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  message: string;
}

export class CreateProcedureInstructionDto extends UpdateProcedureInstructionDto {
  @IsUUID()
  procedure_id: string;
}

export class ListProcedureInstructionsDto {
  @IsUUID()
  procedure_id: string;
}
