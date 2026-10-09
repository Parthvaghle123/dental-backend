import { Module } from '@nestjs/common';
import { NotificationModule } from '../notification/notification.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { Plan } from './entities/plan.model';
import { Subscription } from './entities/subscription.model';
import { SubscriptionPayment } from './entities/subscription-payment.model';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionService } from './subscription.service';
import { User } from '../auth/entities/user.model';

import { ReferralCode } from '../referral/entities/referral-code.model';
import { ReferralRedemption } from '../referral/entities/referral-redemption.model';
import { CreditTransaction } from '../referral/entities/credit-transaction.model';
import { ReferralModule } from '../referral/referral.module';

@Module({
  imports: [
    SequelizeModule.forFeature([
      Plan,
      Subscription,
      SubscriptionPayment,
      User,
      ReferralCode,
      ReferralRedemption,
      CreditTransaction,
    ]),
    NotificationModule,
    ReferralModule,
  ],
  controllers: [SubscriptionController],
  providers: [SubscriptionService],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
