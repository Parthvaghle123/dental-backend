import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { RequestUser } from '../../common/interfaces/request-user.interface';
import { CreateTreatmentPrescriptionDto } from './dto/create-treatment-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { TreatmentPrescriptionService } from './treatment-prescription.service';

@Controller('treatment-prescriptions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TreatmentPrescriptionController {
  constructor(private readonly service: TreatmentPrescriptionService) {}

  @Get()
  @Roles(Role.OWNER, Role.BRANCH_ADMIN, Role.DOCTOR, Role.RECEPTIONIST)
  async list(@CurrentUser() user: RequestUser) {
    const data = await this.service.list(user);
    return { message: 'Treatment prescriptions fetched successfully.', data };
  }

  @Post()
  @Roles(Role.OWNER, Role.BRANCH_ADMIN, Role.DOCTOR)
  async create(
    @Body() dto: CreateTreatmentPrescriptionDto,
    @CurrentUser() user: RequestUser,
  ) {
    const data = await this.service.create(user, dto);
    return { message: 'Treatment prescription created successfully.', data };
  }

  @Put(':id')
  @Roles(Role.OWNER, Role.BRANCH_ADMIN, Role.DOCTOR)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePrescriptionDto,
    @CurrentUser() user: RequestUser,
  ) {
    const data = await this.service.update(user, id, dto);
    return { message: 'Treatment prescription updated successfully.', data };
  }

  @Delete(':id')
  @Roles(Role.OWNER, Role.BRANCH_ADMIN, Role.DOCTOR)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: RequestUser,
  ) {
    await this.service.remove(user, id);
    return { message: 'Treatment prescription deleted successfully.' };
  }
}
