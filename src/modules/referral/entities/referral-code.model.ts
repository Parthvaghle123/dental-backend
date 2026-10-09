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
  HasMany,
  Unique,
  Index,
} from 'sequelize-typescript';
import { User } from '../../auth/entities/user.model';
import { ReferralRedemption } from './referral-redemption.model';

export enum ReferralCodeStatus {
  ACTIVE = 'ACTIVE',
  REDEEMED = 'REDEEMED',
  EXPIRED = 'EXPIRED',
  DISABLED = 'DISABLED',
}

@Table({
  tableName: 'referral_codes',
  timestamps: true,
  underscored: true,
})
export class ReferralCode extends Model {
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
  @Unique
  @Index
  @Column(DataType.STRING(20))
  code: string;

  @AllowNull(false)
  @Default(true)
  @Column(DataType.BOOLEAN)
  is_active: boolean;

  @AllowNull(false)
  @Default(0)
  @Column(DataType.INTEGER)
  redeemed_count: number;

  @AllowNull(false)
  @Default(1)
  @Column(DataType.INTEGER)
  max_redemptions: number;

  @AllowNull(false)
  @Default(ReferralCodeStatus.ACTIVE)
  @Column({
    type: DataType.ENUM(...Object.values(ReferralCodeStatus)),
  })
  status: ReferralCodeStatus;

  @HasMany(() => ReferralRedemption)
  redemptions: ReferralRedemption[];
}
