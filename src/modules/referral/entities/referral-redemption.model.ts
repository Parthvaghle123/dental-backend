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
} from 'sequelize-typescript';
import { User } from '../../auth/entities/user.model';
import { ReferralCode } from './referral-code.model';
import { Subscription } from '../../subscription/entities/subscription.model';
import { SubscriptionPayment } from '../../subscription/entities/subscription-payment.model';

export enum ReferralRedemptionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

@Table({
  tableName: 'referral_redemptions',
  timestamps: true,
  underscored: true,
})
export class ReferralRedemption extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => ReferralCode)
  @AllowNull(false)
  @Index
  @Column(DataType.UUID)
  referral_code_id: string;

  @BelongsTo(() => ReferralCode)
  referral_code_record: ReferralCode;

  @AllowNull(false)
  @Column(DataType.STRING(20))
  referral_code: string;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Index
  @Column(DataType.UUID)
  referrer_user_id: string;

  @BelongsTo(() => User, 'referrer_user_id')
  referrer: User;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Index
  @Column(DataType.UUID)
  referee_user_id: string;

  @BelongsTo(() => User, 'referee_user_id')
  referee: User;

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
  @Default(2000)
  @Column(DataType.INTEGER)
  reward_credits: number;

  @AllowNull(false)
  @Default(ReferralRedemptionStatus.PENDING)
  @Column({
    type: DataType.ENUM(...Object.values(ReferralRedemptionStatus)),
  })
  status: ReferralRedemptionStatus;

  @AllowNull(false)
  @Default(false)
  @Column(DataType.BOOLEAN)
  reward_granted: boolean;

  @AllowNull(true)
  @Column(DataType.DATE)
  completed_at: Date | null;

  @AllowNull(true)
  @Column(DataType.DATE)
  expires_at: Date | null;
}
