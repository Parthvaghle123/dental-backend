import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { RequestUser } from '../../common/interfaces/request-user.interface';
import {
  CreateProcedureInstructionDto,
  UpdateProcedureInstructionDto,
} from './dto/procedure-instruction.dto';
import { ProcedureCatalog } from './entities/procedure-catalog.model';
import { ProcedureInstruction } from './entities/procedure-instruction.model';

@Injectable()
export class ProcedureInstructionService implements OnModuleInit {
  private readonly logger = new Logger(ProcedureInstructionService.name);

  constructor(
    @InjectModel(ProcedureInstruction)
    private instructionModel: typeof ProcedureInstruction,
    @InjectModel(ProcedureCatalog)
    private procedureModel: typeof ProcedureCatalog,
  ) {}

  async onModuleInit() {
    try {
      // One round trip, because this runs on every serverless cold start
      await this.instructionModel.sequelize?.query(`
        CREATE TABLE IF NOT EXISTS procedure_instructions (
          id UUID PRIMARY KEY,
          organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
          procedure_id UUID NOT NULL REFERENCES procedure_catalog(id) ON DELETE CASCADE,
          message TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL
        );
        CREATE INDEX IF NOT EXISTS procedure_instructions_procedure_id_idx
          ON procedure_instructions (procedure_id);
      `);
    } catch (error) {
      this.logger.error('[onModuleInit] Error:', error);
    }
  }

  async list(user: RequestUser, procedureId: string) {
    return this.run('list', async () => {
      const procedure = await this.findProcedure(user, procedureId);
      const rows = await this.instructionModel.findAll({
        where: { organization_id: user.org_id, procedure_id: procedure.id },
        order: [['created_at', 'ASC']],
      });
      return {
        procedure: {
          id: procedure.id,
          name: procedure.name,
          default_cost: procedure.default_cost,
          duration_minutes: procedure.duration_minutes,
        },
        items: rows.map((row) => this.format(row)),
      };
    });
  }

  async create(user: RequestUser, dto: CreateProcedureInstructionDto) {
    return this.run('create', async () => {
      const procedure = await this.findProcedure(user, dto.procedure_id);
      const created = await this.instructionModel.create({
        organization_id: user.org_id,
        procedure_id: procedure.id,
        message: this.cleanMessage(dto.message),
      });
      return this.format(created);
    });
  }

  async update(
    user: RequestUser,
    id: string,
    dto: UpdateProcedureInstructionDto,
  ) {
    return this.run('update', async () => {
      const row = await this.findOwned(user, id);
      await row.update({ message: this.cleanMessage(dto.message) });
      return this.format(row);
    });
  }

  async remove(user: RequestUser, id: string) {
    return this.run('remove', async () => {
      const row = await this.findOwned(user, id);
      await row.destroy();
    });
  }

  /** Bullet points of each procedure. A failure here must not block the catalog or the treatment plan. */
  async getPointsByProcedure(organizationId: string, procedureIds: string[]) {
    const points = new Map<string, string[]>();
    if (procedureIds.length === 0) return points;
    try {
      const rows = await this.instructionModel.findAll({
        where: { organization_id: organizationId, procedure_id: procedureIds },
        order: [['created_at', 'ASC']],
      });
      for (const row of rows) {
        points.set(row.procedure_id, [
          ...(points.get(row.procedure_id) ?? []),
          ...row.message.split('\n'),
        ]);
      }
    } catch (error) {
      this.logger.error('[getPointsByProcedure] Error:', error);
    }
    return points;
  }

  private cleanMessage(message: string) {
    const lines = message
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*•\s*/, '').trim())
      .filter(Boolean);
    if (lines.length === 0) {
      throw new BadRequestException('Please enter at least one instruction.');
    }
    return lines.join('\n');
  }

  private async findProcedure(user: RequestUser, id: string) {
    const procedure = await this.procedureModel.findOne({
      where: { id, organization_id: user.org_id, is_deleted: false },
    });
    if (!procedure) throw new NotFoundException('Procedure not found.');
    return procedure;
  }

  private async findOwned(user: RequestUser, id: string) {
    const row = await this.instructionModel.findOne({
      where: { id, organization_id: user.org_id },
    });
    if (!row) throw new NotFoundException('Instruction not found.');
    return row;
  }

  private format(row: ProcedureInstruction) {
    return {
      id: row.id,
      message: row.message,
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
