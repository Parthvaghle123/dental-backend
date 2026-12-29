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
import { ProcedureCatalog } from './procedure-catalog.model';

@Table({ tableName: 'procedure_instructions', timestamps: true })
export class ProcedureInstruction extends Model {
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

  // One bullet point per line, saved without the bullet itself
  @AllowNull(false)
  @Column(DataType.TEXT)
  declare message: string;

  @CreatedAt
  @Column(DataType.DATE)
  declare created_at: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  declare updated_at: Date;
}
