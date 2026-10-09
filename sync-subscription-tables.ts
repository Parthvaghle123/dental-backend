import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { Plan } from './src/modules/subscription/entities/plan.model';
import { Subscription } from './src/modules/subscription/entities/subscription.model';
import { SubscriptionPayment } from './src/modules/subscription/entities/subscription-payment.model';
import { Organization } from './src/modules/organization/entities/organization.model';

import { User } from './src/modules/auth/entities/user.model';
import { ReferralCode } from './src/modules/referral/entities/referral-code.model';
import { ReferralRedemption } from './src/modules/referral/entities/referral-redemption.model';
import { CreditTransaction } from './src/modules/referral/entities/credit-transaction.model';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  console.log('Syncing subscription and referral tables...');
  await User.sync({ alter: true });
  await Plan.sync({ alter: true });
  await Subscription.sync({ alter: true });
  await SubscriptionPayment.sync({ alter: true });
  await ReferralCode.sync({ alter: true });
  await ReferralRedemption.sync({ alter: true });
  await CreditTransaction.sync({ alter: true });
  
  console.log('Tables synced.');
  await app.close();
}

bootstrap();
