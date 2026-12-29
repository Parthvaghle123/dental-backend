import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { RequestUser } from '../../common/interfaces/request-user.interface';
import {
  CreateProcedureInstructionDto,
  ListProcedureInstructionsDto,
  UpdateProcedureInstructionDto,
} from './dto/procedure-instruction.dto';
import { ProcedureInstructionService } from './procedure-instruction.service';

@Controller('procedure-instructions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProcedureInstructionController {
  constructor(private readonly service: ProcedureInstructionService) {}

  @Get()
  @Roles(Role.OWNER, Role.BRANCH_ADMIN, Role.DOCTOR, Role.RECEPTIONIST)
  async list(
    @Query() query: ListProcedureInstructionsDto,
    @CurrentUser() user: RequestUser,
  ) {
    const data = await this.service.list(user, query.procedure_id);
    return { message: 'Instructions fetched successfully.', data };
  }

  @Post()
  @Roles(Role.OWNER, Role.BRANCH_ADMIN, Role.DOCTOR)
  async create(
    @Body() dto: CreateProcedureInstructionDto,
    @CurrentUser() user: RequestUser,
  ) {
    const data = await this.service.create(user, dto);
    return { message: 'Instruction added successfully.', data };
  }

  @Put(':id')
  @Roles(Role.OWNER, Role.BRANCH_ADMIN, Role.DOCTOR)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProcedureInstructionDto,
    @CurrentUser() user: RequestUser,
  ) {
    const data = await this.service.update(user, id, dto);
    return { message: 'Instruction updated successfully.', data };
  }

  @Delete(':id')
  @Roles(Role.OWNER, Role.BRANCH_ADMIN, Role.DOCTOR)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: RequestUser,
  ) {
    await this.service.remove(user, id);
    return { message: 'Instruction deleted successfully.' };
  }
}
