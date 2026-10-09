import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class ApplyReferralDto {
  @IsNotEmpty({ message: 'Referral code is required' })
  @IsString({ message: 'Referral code must be a string' })
  @Length(4, 20, { message: 'Referral code must be between 4 and 20 characters' })
  code: string;

  @IsOptional()
  @IsString()
  plan_id?: string;
}
