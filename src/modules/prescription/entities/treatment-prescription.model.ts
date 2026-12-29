import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  BelongsTo,
  ForeignKey,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { Organization } from '../../organization/entities/organization.model';
import { ProcedureCatalog } from '../../catalog/entities/procedure-catalog.model';

export interface TreatmentPrescriptionMedicine {
  medicine_name: string;
  dosage: string;
  quantity: number;
  duration_days: number;
  timing: string;
}

@Table({ tableName: 'treatment_prescriptions', timestamps: true })
export class TreatmentPrescription extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => Organization)
  @AllowNull(false)
  @Column(DataType.UUID)
  declare organization_id: string;

  @BelongsTo(() => Organization)
  declare organization: Organization;

  @ForeignKey(() => ProcedureCatalog)
  @AllowNull(false)
  @Column(DataType.UUID)
  declare procedure_id: string;

  @BelongsTo(() => ProcedureCatalog)
  declare procedure: ProcedureCatalog;

  @AllowNull(true)
  @Column(DataType.TEXT)
  declare advice: string | null;

  @AllowNull(false)
  @Column(DataType.JSONB)
  declare medicines: TreatmentPrescriptionMedicine[];

  @CreatedAt
  @Column(DataType.DATE)
  declare created_at: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  declare updated_at: Date;
}
