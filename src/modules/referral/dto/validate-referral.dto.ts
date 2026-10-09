import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class ValidateReferralDto {
  @IsNotEmpty({ message: 'Referral code is required' })
  @IsString({ message: 'Referral code must be a string' })
  @Length(4, 20, { message: 'Referral code must be between 4 and 20 characters' })
  code: string;
}
