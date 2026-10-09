import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  ForeignKey,
  BelongsTo,
  Index,
  Unique,
} from 'sequelize-typescript';
import { User } from '../../auth/entities/user.model';
import { ReferralRedemption } from './referral-redemption.model';
import { Subscription } from '../../subscription/entities/subscription.model';
import { SubscriptionPayment } from '../../subscription/entities/subscription-payment.model';

export enum CreditTransactionType {
  REFERRAL_REWARD = 'REFERRAL_REWARD',
  REDEMPTION = 'REDEMPTION',
  REFUND = 'REFUND',
  ADJUSTMENT = 'ADJUSTMENT',
}

export enum CreditTransactionStatus {
  SUCCESS = 'SUCCESS',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
}

@Table({
  tableName: 'credit_transactions',
  timestamps: true,
  underscored: true,
})
export class CreditTransaction extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Index
  @Column(DataType.UUID)
  user_id: string;

  @BelongsTo(() => User)
  user: User;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM(...Object.values(CreditTransactionType)),
  })
  type: CreditTransactionType;

  @AllowNull(false)
  @Column(DataType.DECIMAL(10, 2))
  amount: number;

  @AllowNull(false)
  @Column(DataType.DECIMAL(10, 2))
  balance_after: number;

  @ForeignKey(() => ReferralRedemption)
  @AllowNull(true)
  @Index
  @Column(DataType.UUID)
  referral_redemption_id: string | null;

  @BelongsTo(() => ReferralRedemption)
  referral_redemption: ReferralRedemption;

  @ForeignKey(() => Subscription)
  @AllowNull(true)
  @Column(DataType.UUID)
  subscription_id: string | null;

  @BelongsTo(() => Subscription)
  subscription: Subscription;

  @ForeignKey(() => SubscriptionPayment)
  @AllowNull(true)
  @Column(DataType.UUID)
  payment_id: string | null;

  @BelongsTo(() => SubscriptionPayment)
  payment: SubscriptionPayment;

  @AllowNull(false)
  @Default(CreditTransactionStatus.SUCCESS)
  @Column({
    type: DataType.ENUM(...Object.values(CreditTransactionStatus)),
  })
  status: CreditTransactionStatus;

  @AllowNull(true)
  @Column(DataType.STRING)
  description: string;

  @AllowNull(true)
  @Unique
  @Index
  @Column(DataType.STRING)
  idempotency_key: string | null;
}
