import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import crypto from 'crypto';
import { Op } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { User } from '../auth/entities/user.model';
import { ReferralCode, ReferralCodeStatus } from './entities/referral-code.model';
import {
  ReferralRedemption,
  ReferralRedemptionStatus,
} from './entities/referral-redemption.model';
import {
  CreditTransaction,
  CreditTransactionType,
  CreditTransactionStatus,
} from './entities/credit-transaction.model';
import { REFERRAL_CONSTANTS } from './referral.constants';

@Injectable()
export class ReferralService implements OnModuleInit {
  private readonly logger = new Logger(ReferralService.name);

  constructor(
    @InjectModel(ReferralCode)
    private readonly referralCodeModel: typeof ReferralCode,
    @InjectModel(ReferralRedemption)
    private readonly redemptionModel: typeof ReferralRedemption,
    @InjectModel(CreditTransaction)
    private readonly transactionModel: typeof CreditTransaction,
    @InjectModel(User)
    private readonly userModel: typeof User,
    private readonly sequelize: Sequelize,
  ) {}

  async onModuleInit() {
    try {
      // Ensure database columns exist safely
      await this.sequelize.query(`
        ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_credit_balance NUMERIC(10, 2) DEFAULT 0;
      `);
      await this.sequelize.query(`
        ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS credits_redeemed NUMERIC(10, 2) DEFAULT 0;
      `);
      await this.sequelize.query(`
        ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS credit_discount_amount NUMERIC(10, 2) DEFAULT 0;
      `);
      await this.sequelize.query(`
        ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS original_amount NUMERIC(10, 2);
      `);
      await this.sequelize.query(`
        ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS referral_code VARCHAR(20);
      `);
      await this.sequelize.query(`
        ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS referral_redemption_id UUID;
      `);

      // Ensure tables are synced
      await this.referralCodeModel.sync({ alter: false });
      await this.redemptionModel.sync({ alter: false });
      await this.transactionModel.sync({ alter: false });

      // Drop unique constraint on referral_codes(user_id) if it exists so users can generate new codes after redemption
      await this.sequelize.query(`
        DO $$ 
        BEGIN 
          IF EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'referral_codes_user_id_key'
          ) THEN 
            ALTER TABLE referral_codes DROP CONSTRAINT referral_codes_user_id_key;
          END IF;
        END $$;
      `);

      this.logger.log('Referral system database tables and columns initialized.');
    } catch (err) {
      this.logger.warn('Could not auto-sync referral tables: ' + err.message);
    }
  }

  /**
   * Helper to mask email for privacy in referral history (e.g. j***e@example.com)
   */
  private maskEmail(email: string): string {
    if (!email) return 'User';
    const parts = email.split('@');
    if (parts.length !== 2) return email;
    const name = parts[0];
    const domain = parts[1];
    if (name.length <= 2) {
      return `${name[0]}*@${domain}`;
    }
    return `${name[0]}***${name[name.length - 1]}@${domain}`;
  }

  /**
   * Generates a cryptographically secure alphanumeric random referral code
   * Format: DENT + 6 alphanumeric chars, e.g. DENT7K9X2P
   */
  private generateRandomCode(): string {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Removed confusing characters like 0, 1, O, I
    let randomPart = '';
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) {
      randomPart += chars[bytes[i] % chars.length];
    }
    return `DENT${randomPart}`;
  }

  /**
   * 1. Generate referral code for authenticated user (max 5 active unused codes)
   */
  async generateCode(userId: string) {
    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    // Count user's current active, unredeemed referral codes
    const activeCount = await this.referralCodeModel.count({
      where: {
        user_id: userId,
        status: ReferralCodeStatus.ACTIVE,
        is_active: true,
        redeemed_count: 0,
      },
    });

    if (activeCount >= REFERRAL_CONSTANTS.MAX_ACTIVE_CODES_PER_USER) {
      throw new BadRequestException(
        `You have reached the maximum limit of ${REFERRAL_CONSTANTS.MAX_ACTIVE_CODES_PER_USER} active referral codes. Share your existing codes or wait for one to be redeemed.`,
      );
    }

    // Attempt generation with collision-safe retries (up to 5 attempts)
    let attempts = 0;
    const maxAttempts = 5;

    while (attempts < maxAttempts) {
      attempts++;
      const generatedCode = this.generateRandomCode();

      try {
        const created = await this.referralCodeModel.create({
          user_id: userId,
          code: generatedCode,
          is_active: true,
          redeemed_count: 0,
          max_redemptions: 1,
          status: ReferralCodeStatus.ACTIVE,
        });

        const newActiveCount = activeCount + 1;

        return {
          code: created.code,
          status: created.status,
          redeemed_count: created.redeemed_count,
          max_redemptions: created.max_redemptions,
          active_codes_count: newActiveCount,
          max_active_codes: REFERRAL_CONSTANTS.MAX_ACTIVE_CODES_PER_USER,
          can_generate_more: newActiveCount < REFERRAL_CONSTANTS.MAX_ACTIVE_CODES_PER_USER,
          created_at: (created as any).created_at || (created as any).createdAt,
          is_new: true,
        };
      } catch (err) {
        // If collision occurs (unique constraint violation), retry
        if (err.name === 'SequelizeUniqueConstraintError' && attempts < maxAttempts) {
          this.logger.warn(
            `Referral code collision detected for code ${generatedCode}. Retrying attempt ${attempts}...`,
          );
          continue;
        }
        throw err;
      }
    }

    throw new ConflictException(
      'Could not generate a unique referral code. Please try again.',
    );
  }

  /**
   * 2. Fetch authenticated user's referral profile, balance & history
   */
  async getReferralMe(userId: string) {
    const [user, redemptions, transactions, activeCodesRecords] = await Promise.all([
      this.userModel.findByPk(userId, {
        attributes: ['id', 'first_name', 'last_name', 'email', 'referral_credit_balance'],
      }),
      this.redemptionModel.findAll({
        where: { referrer_user_id: userId },
        include: [
          {
            model: User,
            as: 'referee',
            attributes: ['id', 'first_name', 'last_name', 'email'],
          },
        ],
        order: [['created_at', 'DESC']],
      }),
      this.transactionModel.findAll({
        where: { user_id: userId },
        order: [['created_at', 'DESC']],
        limit: 50,
      }),
      this.referralCodeModel.findAll({
        where: {
          user_id: userId,
          status: ReferralCodeStatus.ACTIVE,
          is_active: true,
          redeemed_count: 0,
        },
        order: [['created_at', 'DESC']],
      }),
    ]);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const activeCodes = activeCodesRecords.map((c) => ({
      id: c.id,
      code: c.code,
      created_at: (c as any).created_at || (c as any).createdAt,
      status: c.status,
      redeemed_count: c.redeemed_count,
      max_redemptions: c.max_redemptions,
    }));

    const activeCodesCount = activeCodes.length;
    const canGenerateMore = activeCodesCount < REFERRAL_CONSTANTS.MAX_ACTIVE_CODES_PER_USER;
    const primaryCode = activeCodes.length > 0 ? activeCodes[0].code : null;

    const availableCredits = Number(user.referral_credit_balance) || 0;

    const formattedRedemptions = redemptions.map((r) => ({
      id: r.id,
      referral_code: r.referral_code,
      referee_name: r.referee
        ? `${r.referee.first_name || ''} ${r.referee.last_name || ''}`.trim() || 'Valued Doctor'
        : 'Referred User',
      referee_masked_email: r.referee ? this.maskEmail(r.referee.email) : 'User',
      reward_credits: r.reward_credits,
      status: r.status,
      reward_granted: r.reward_granted,
      completed_at: r.completed_at,
      created_at: (r as any).created_at || (r as any).createdAt,
    }));

    const formattedTransactions = transactions.map((t) => ({
      id: t.id,
      type: t.type,
      amount: Number(t.amount),
      balance_after: Number(t.balance_after),
      status: t.status,
      description: t.description,
      created_at: (t as any).created_at || (t as any).createdAt,
    }));

    return {
      referral_code: primaryCode,
      active_codes: activeCodes.map((c) => c.code),
      active_codes_detail: activeCodes,
      active_codes_count: activeCodesCount,
      max_active_codes: REFERRAL_CONSTANTS.MAX_ACTIVE_CODES_PER_USER,
      can_generate_more: canGenerateMore,
      can_generate_new: canGenerateMore,
      available_credits: availableCredits,
      credit_value_inr: availableCredits * REFERRAL_CONSTANTS.CREDIT_TO_RUPEE_RATE,
      reward_per_referral: REFERRAL_CONSTANTS.REFERRAL_REWARD_CREDITS,
      referrals: formattedRedemptions,
      transactions: formattedTransactions,
    };
  }

  /**
   * 3. Validate a referral code for checkout
   */
  async validateReferralCode(userId: string, rawCode: string) {
    if (!rawCode || typeof rawCode !== 'string') {
      throw new BadRequestException('Please enter a referral code.');
    }

    const normalizedCode = rawCode.trim().toUpperCase();

    if (normalizedCode.length < 4) {
      throw new BadRequestException('Referral code is too short.');
    }

    const codeRecord = await this.referralCodeModel.findOne({
      where: { code: normalizedCode },
      include: [
        {
          model: User,
          attributes: ['id', 'first_name', 'last_name'],
        },
      ],
    });

    if (!codeRecord) {
      throw new NotFoundException('Invalid referral code. Please check and try again.');
    }

    // Check 1: User cannot use their own referral code
    if (codeRecord.user_id === userId) {
      throw new BadRequestException('You cannot use your own referral code.');
    }

    // Check 2: Active check
    if (!codeRecord.is_active || codeRecord.status === ReferralCodeStatus.DISABLED) {
      throw new BadRequestException('This referral code is inactive.');
    }

    // Check 3: One referral code — One referred customer (check if this specific code was already redeemed)
    const existingCodeRedemption = await this.redemptionModel.findOne({
      where: {
        referral_code_id: codeRecord.id,
        status: ReferralRedemptionStatus.COMPLETED,
      },
    });

    if (
      codeRecord.redeemed_count >= codeRecord.max_redemptions ||
      codeRecord.status === ReferralCodeStatus.REDEEMED ||
      existingCodeRedemption
    ) {
      throw new BadRequestException('This referral code has already been used.');
    }

    const referrerName = codeRecord.user
      ? `${codeRecord.user.first_name || ''} ${codeRecord.user.last_name || ''}`.trim() || 'DentCare Member'
      : 'DentCare Member';

    return {
      valid: true,
      code: codeRecord.code,
      referrer_name: referrerName,
      message: 'Referral code applied successfully!',
    };
  }

  /**
   * 4. Apply referral code (associates and validates)
   */
  async applyReferralCode(userId: string, rawCode: string, planId?: string) {
    return this.validateReferralCode(userId, rawCode);
  }

  /**
   * 5. Get current credit balance for authenticated user
   */
  async getCreditBalance(userId: string) {
    const user = await this.userModel.findByPk(userId, {
      attributes: ['id', 'referral_credit_balance'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const balance = Number(user.referral_credit_balance) || 0;

    return {
      balance,
      credit_value_inr: balance * REFERRAL_CONSTANTS.CREDIT_TO_RUPEE_RATE,
      conversion_rate: REFERRAL_CONSTANTS.CREDIT_TO_RUPEE_RATE,
    };
  }

  /**
   * 6. Concurrency-safe & Idempotent referral reward allocation upon verified payment
   */
  async completeReferralReward({
    redemptionId,
    subscriptionId,
    paymentId,
    transaction,
  }: {
    redemptionId: string;
    subscriptionId: string;
    paymentId: string;
    transaction?: any;
  }) {
    if (!redemptionId) return null;

    const redemption = await this.redemptionModel.findByPk(redemptionId, {
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    if (!redemption) {
      this.logger.warn(`Redemption record not found for id ${redemptionId}`);
      return null;
    }

    // Idempotency: If already completed or reward granted, do NOT reward again
    if (
      redemption.status === ReferralRedemptionStatus.COMPLETED &&
      redemption.reward_granted
    ) {
      this.logger.log(
        `Referral reward already processed for redemption ${redemptionId}. Skipping.`,
      );
      return redemption;
    }

    // 1. Mark redemption completed
    redemption.status = ReferralRedemptionStatus.COMPLETED;
    redemption.reward_granted = true;
    redemption.subscription_id = subscriptionId;
    redemption.payment_id = paymentId;
    redemption.completed_at = new Date();
    await redemption.save({ transaction });

    // 2. Mark ReferralCode redeemed
    const referralCode = await this.referralCodeModel.findByPk(
      redemption.referral_code_id,
      {
        transaction,
        lock: transaction ? transaction.LOCK.UPDATE : undefined,
      },
    );

    if (referralCode) {
      referralCode.redeemed_count = (referralCode.redeemed_count || 0) + 1;
      referralCode.status = ReferralCodeStatus.REDEEMED;
      await referralCode.save({ transaction });
    }

    // 3. Credit the referrer with 2,000 credits
    const referrer = await this.userModel.findByPk(redemption.referrer_user_id, {
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });

    if (referrer) {
      const currentBalance = Number(referrer.referral_credit_balance) || 0;
      const newBalance = currentBalance + REFERRAL_CONSTANTS.REFERRAL_REWARD_CREDITS;
      referrer.referral_credit_balance = newBalance;
      await referrer.save({ transaction });

      // 4. Create immutable credit ledger entry
      const idempotencyKey = `ref_reward_${redemption.id}`;
      const existingLedger = await this.transactionModel.findOne({
        where: { idempotency_key: idempotencyKey },
        transaction,
      });

      if (!existingLedger) {
        await this.transactionModel.create(
          {
            user_id: referrer.id,
            type: CreditTransactionType.REFERRAL_REWARD,
            amount: REFERRAL_CONSTANTS.REFERRAL_REWARD_CREDITS,
            balance_after: newBalance,
            referral_redemption_id: redemption.id,
            subscription_id: subscriptionId,
            payment_id: paymentId,
            status: CreditTransactionStatus.SUCCESS,
            description: `Referral reward of ${REFERRAL_CONSTANTS.REFERRAL_REWARD_CREDITS} credits for referring a clinic`,
            idempotency_key: idempotencyKey,
          },
          { transaction },
        );
      }

      this.logger.log(
        `Granted ${REFERRAL_CONSTANTS.REFERRAL_REWARD_CREDITS} referral credits to referrer user ${referrer.id}. New balance: ${newBalance}`,
      );
    }

    return redemption;
  }
}
