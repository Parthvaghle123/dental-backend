import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken, getConnectionToken } from '@nestjs/sequelize';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ReferralService } from './referral.service';
import {
  ReferralCode,
  ReferralCodeStatus,
  ReferralRedemption,
  ReferralRedemptionStatus,
  CreditTransaction,
} from './entities';
import { User } from '../auth/entities/user.model';
import { REFERRAL_CONSTANTS } from './referral.constants';

describe('ReferralService', () => {
  let service: ReferralService;
  let referralCodeModel: any;
  let referralRedemptionModel: any;
  let creditTransactionModel: any;
  let userModel: any;
  let mockSequelize: any;

  const mockReferralCode = {
    id: 'code-123',
    user_id: 'user-referrer',
    code: 'DENTAB12CD',
    is_active: true,
    redeemed_count: 0,
    max_redemptions: 1,
    status: 'ACTIVE',
    createdAt: new Date(),
    user: { id: 'user-referrer', first_name: 'Dr. John', last_name: 'Doe' },
    save: jest.fn().mockResolvedValue(true),
  };

  const mockUser = {
    id: 'user-referrer',
    first_name: 'Dr. John',
    last_name: 'Doe',
    email: 'referrer@dental.com',
    referral_credit_balance: 0,
    save: jest.fn().mockResolvedValue(true),
  };

  beforeEach(async () => {
    referralCodeModel = {
      findOne: jest.fn(),
      findAll: jest.fn(),
      findByPk: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      sync: jest.fn().mockResolvedValue(true),
    };

    referralRedemptionModel = {
      findOne: jest.fn(),
      findAll: jest.fn(),
      findByPk: jest.fn(),
      create: jest.fn(),
      sync: jest.fn().mockResolvedValue(true),
    };

    creditTransactionModel = {
      findOne: jest.fn(),
      findAll: jest.fn(),
      findByPk: jest.fn(),
      create: jest.fn(),
      sync: jest.fn().mockResolvedValue(true),
    };

    userModel = {
      findByPk: jest.fn(),
      findOne: jest.fn(),
    };

    mockSequelize = {
      transaction: jest.fn().mockImplementation(async (cb) => cb({})),
      query: jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReferralService,
        {
          provide: getModelToken(ReferralCode),
          useValue: referralCodeModel,
        },
        {
          provide: getModelToken(ReferralRedemption),
          useValue: referralRedemptionModel,
        },
        {
          provide: getModelToken(CreditTransaction),
          useValue: creditTransactionModel,
        },
        {
          provide: getModelToken(User),
          useValue: userModel,
        },
        {
          provide: getConnectionToken(),
          useValue: mockSequelize,
        },
      ],
    }).compile();

    service = module.get<ReferralService>(ReferralService);
  });

  describe('generateCode', () => {
    it('should generate a new code when active count is below 5', async () => {
      referralCodeModel.count.mockResolvedValue(2);
      referralCodeModel.create.mockImplementation((dto) => ({
        ...dto,
        id: 'new-code-123',
        createdAt: new Date(),
      }));

      const result = await service.generateCode('user-new');
      expect(result.code).toMatch(/^DENT[A-Z0-9]{6}$/);
      expect(result.active_codes_count).toBe(3);
      expect(result.can_generate_more).toBe(true);
      expect(referralCodeModel.create).toHaveBeenCalled();
    });

    it('should reject generation when active count is 5', async () => {
      referralCodeModel.count.mockResolvedValue(5);

      await expect(service.generateCode('user-5-codes')).rejects.toThrow(
        BadRequestException,
      );
      expect(referralCodeModel.create).not.toHaveBeenCalled();
    });
  });

  describe('validateReferralCode', () => {
    it('should successfully validate an active code for a referee', async () => {
      referralCodeModel.findOne.mockResolvedValue(mockReferralCode);
      referralRedemptionModel.findOne.mockResolvedValue(null);

      const result = await service.validateReferralCode('user-referee', '  dentab12cd  ');
      expect(result.valid).toBe(true);
      expect(result.code).toBe('DENTAB12CD');
      expect(result.referrer_name).toBe('Dr. John Doe');
    });

    it('should reject non-existent referral code', async () => {
      referralCodeModel.findOne.mockResolvedValue(null);

      await expect(
        service.validateReferralCode('user-referee', 'INVALIDCODE'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject self-referrals', async () => {
      referralCodeModel.findOne.mockResolvedValue(mockReferralCode);

      await expect(
        service.validateReferralCode('user-referrer', 'DENTAB12CD'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject already used code', async () => {
      referralCodeModel.findOne.mockResolvedValue({
        ...mockReferralCode,
        redeemed_count: 1,
        max_redemptions: 1,
        status: ReferralCodeStatus.REDEEMED,
      });

      await expect(
        service.validateReferralCode('user-referee', 'DENTAB12CD'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('completeReferralReward', () => {
    it('should grant 2,000 credits to the referrer upon successful payment', async () => {
      const redemptionRecord = {
        id: 'redemption-1',
        referral_code_id: 'code-123',
        referral_code: 'DENTAB12CD',
        referrer_user_id: 'user-referrer',
        referee_user_id: 'user-referee',
        reward_credits: REFERRAL_CONSTANTS.REFERRAL_REWARD_CREDITS,
        status: 'pending',
        reward_granted: false,
        save: jest.fn().mockResolvedValue(true),
      };

      const codeRecord = {
        id: 'code-123',
        redeemed_count: 0,
        max_redemptions: 1,
        status: 'active',
        save: jest.fn().mockResolvedValue(true),
      };

      const referrerUser = {
        id: 'user-referrer',
        referral_credit_balance: 500,
        save: jest.fn().mockResolvedValue(true),
      };

      referralRedemptionModel.findByPk.mockResolvedValue(redemptionRecord);
      referralCodeModel.findByPk.mockResolvedValue(codeRecord);
      userModel.findByPk.mockResolvedValue(referrerUser);
      creditTransactionModel.findOne.mockResolvedValue(null);
      creditTransactionModel.create.mockResolvedValue({ id: 'tx-1' });

      const result = await service.completeReferralReward({
        redemptionId: 'redemption-1',
        subscriptionId: 'sub-1',
        paymentId: 'pay-1',
      });

      expect(result).toBeDefined();
      expect(referrerUser.referral_credit_balance).toBe(2500);
      expect(redemptionRecord.reward_granted).toBe(true);
      expect(codeRecord.status).toBe(ReferralCodeStatus.REDEEMED);
      expect(codeRecord.redeemed_count).toBe(1);
    });

    it('should be idempotent and not duplicate reward on retry', async () => {
      const redemptionRecord = {
        id: 'redemption-1',
        referrer_user_id: 'user-referrer',
        reward_credits: 2000,
        status: ReferralRedemptionStatus.COMPLETED,
        reward_granted: true,
        save: jest.fn(),
      };

      referralRedemptionModel.findByPk.mockResolvedValue(redemptionRecord);

      const result = await service.completeReferralReward({
        redemptionId: 'redemption-1',
        subscriptionId: 'sub-1',
        paymentId: 'pay-1',
      });

      expect(result).toBe(redemptionRecord);
      expect(userModel.findByPk).not.toHaveBeenCalled();
    });
  });

  describe('getCreditBalance', () => {
    it('should return the current user available balance', async () => {
      userModel.findByPk.mockResolvedValue({
        id: 'user-1',
        referral_credit_balance: 2000,
      });

      const balance = await service.getCreditBalance('user-1');
      expect(balance.balance).toBe(2000);
      expect(balance.conversion_rate).toBe(REFERRAL_CONSTANTS.CREDIT_TO_RUPEE_RATE);
      expect(balance.credit_value_inr).toBe(2000);
    });
  });
});
