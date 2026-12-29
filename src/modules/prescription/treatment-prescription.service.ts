import {
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { UniqueConstraintError } from 'sequelize';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import { ProcedureCatalog } from '../catalog/entities/procedure-catalog.model';
import { CreateTreatmentPrescriptionDto } from './dto/create-treatment-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { TreatmentPrescription } from './entities/treatment-prescription.model';

@Injectable()
export class TreatmentPrescriptionService implements OnModuleInit {
  private readonly logger = new Logger(TreatmentPrescriptionService.name);

  constructor(
    @InjectModel(TreatmentPrescription)
    private treatmentPrescriptionModel: typeof TreatmentPrescription,
    @InjectModel(ProcedureCatalog)
    private procedureModel: typeof ProcedureCatalog,
  ) {}

  async onModuleInit() {
    try {
      // One round trip, because this runs on every serverless cold start
      await this.treatmentPrescriptionModel.sequelize?.query(`
        CREATE TABLE IF NOT EXISTS treatment_prescriptions (
          id UUID PRIMARY KEY,
          organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
          procedure_id UUID NOT NULL UNIQUE REFERENCES procedure_catalog(id) ON DELETE CASCADE,
          advice TEXT,
          medicines JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL
        );
        ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS treatment_prescription_id UUID
          REFERENCES treatment_prescriptions(id) ON DELETE SET NULL;
      `);
    } catch (error) {
      this.logger.error('[onModuleInit] Error:', error);
    }
  }

  async list(user: RequestUser) {
    return this.run('list', async () => {
      const rows = await this.treatmentPrescriptionModel.findAll({
        where: { organization_id: user.org_id },
        include: [
          {
            model: this.procedureModel,
            attributes: ['id', 'name'],
            where: { is_deleted: false },
          },
        ],
        order: [['created_at', 'DESC']],
      });
      return rows.map((row) => this.format(row, row.procedure));
    });
  }

  async create(user: RequestUser, dto: CreateTreatmentPrescriptionDto) {
    return this.run('create', async () => {
      const procedure = await this.procedureModel.findOne({
        where: {
          id: dto.procedure_id,
          organization_id: user.org_id,
          is_active: true,
          is_deleted: false,
        },
      });
      if (!procedure) throw new NotFoundException('Treatment not found.');

      try {
        const created = await this.treatmentPrescriptionModel.create({
          organization_id: user.org_id,
          procedure_id: procedure.id,
          advice: dto.advice || null,
          medicines: dto.medicines,
        });
        return this.format(created, procedure);
      } catch (error) {
        if (error instanceof UniqueConstraintError) {
          throw new ConflictException(
            'This treatment already has a prescription. Edit it instead.',
          );
        }
        throw error;
      }
    });
  }

  async update(user: RequestUser, id: string, dto: UpdatePrescriptionDto) {
    return this.run('update', async () => {
      const row = await this.findOwned(user, id);
      await row.update({
        advice: dto.advice === undefined ? row.advice : dto.advice || null,
        medicines: dto.medicines ?? row.medicines,
      });
      return this.format(row, row.procedure);
    });
  }

  async remove(user: RequestUser, id: string) {
    return this.run('remove', async () => {
      const row = await this.findOwned(user, id);
      await row.destroy();
    });
  }

  private async findOwned(user: RequestUser, id: string) {
    const row = await this.treatmentPrescriptionModel.findOne({
      where: { id, organization_id: user.org_id },
      include: [{ model: this.procedureModel, attributes: ['id', 'name'] }],
    });
    if (!row) throw new NotFoundException('Treatment prescription not found.');
    return row;
  }

  private format(row: TreatmentPrescription, procedure: ProcedureCatalog) {
    return {
      id: row.id,
      procedure: { id: procedure.id, name: procedure.name },
      advice: row.advice,
      medicines: row.medicines,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  private async run<T>(action: string, work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error(`[${action}] Error:`, error);
      throw new InternalServerErrorException(
        'Something went wrong. Please try again.',
      );
    }
  }
}
