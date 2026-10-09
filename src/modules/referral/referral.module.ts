import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ReferralCode } from './entities/referral-code.model';
import { ReferralRedemption } from './entities/referral-redemption.model';
import { CreditTransaction } from './entities/credit-transaction.model';
import { User } from '../auth/entities/user.model';
import { ReferralService } from './referral.service';
import { ReferralController, CreditsController } from './referral.controller';

@Module({
  imports: [
    SequelizeModule.forFeature([
      ReferralCode,
      ReferralRedemption,
      CreditTransaction,
      User,
    ]),
  ],
  controllers: [ReferralController, CreditsController],
  providers: [ReferralService],
  exports: [ReferralService],
})
export class ReferralModule {}
