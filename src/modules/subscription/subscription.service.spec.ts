import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken, getConnectionToken } from '@nestjs/sequelize';
import { SubscriptionService } from './subscription.service';
import { Plan } from './entities/plan.model';
import { Subscription } from './entities/subscription.model';
import { SubscriptionPayment } from './entities/subscription-payment.model';
import { User } from '../auth/entities/user.model';
import { ReferralCode, ReferralRedemption, CreditTransaction } from '../referral/entities';
import { ReferralService } from '../referral/referral.service';
import { EmailService } from '../notification/email.service';

describe('SubscriptionService', () => {
  let service: SubscriptionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        {
          provide: getModelToken(Plan),
          useValue: { findByPk: jest.fn(), findAll: jest.fn(), sync: jest.fn() },
        },
        {
          provide: getModelToken(Subscription),
          useValue: { findOne: jest.fn(), create: jest.fn(), sync: jest.fn() },
        },
        {
          provide: getModelToken(SubscriptionPayment),
          useValue: { findOne: jest.fn(), create: jest.fn(), sync: jest.fn() },
        },
        {
          provide: getModelToken(User),
          useValue: { findByPk: jest.fn() },
        },
        {
          provide: getModelToken(ReferralCode),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getModelToken(ReferralRedemption),
          useValue: { findOne: jest.fn(), create: jest.fn() },
        },
        {
          provide: getModelToken(CreditTransaction),
          useValue: { create: jest.fn() },
        },
        {
          provide: ReferralService,
          useValue: {
            validateReferralCode: jest.fn(),
            completeReferralReward: jest.fn(),
          },
        },
        {
          provide: EmailService,
          useValue: { sendSubscriptionSuccessEmail: jest.fn() },
        },
        {
          provide: getConnectionToken(),
          useValue: {
            transaction: jest.fn().mockImplementation(async (cb) => cb({})),
            query: jest.fn().mockResolvedValue([]),
          },
        },
      ],
    }).compile();

    service = module.get<SubscriptionService>(SubscriptionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
