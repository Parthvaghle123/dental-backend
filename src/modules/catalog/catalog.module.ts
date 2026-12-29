import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { ProcedureCatalog } from './entities/procedure-catalog.model';
import { ProcedureInstruction } from './entities/procedure-instruction.model';
import { ProcedureInstructionController } from './procedure-instruction.controller';
import { ProcedureInstructionService } from './procedure-instruction.service';
import { ProcedureCategory } from './entities/procedure-category.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      ProcedureCatalog,
      ProcedureCategory,
      ProcedureInstruction,
    ]),
  ],
  controllers: [CatalogController, ProcedureInstructionController],
  providers: [CatalogService, ProcedureInstructionService],
  exports: [SequelizeModule, CatalogService, ProcedureInstructionService],
})
export class CatalogModule {}
