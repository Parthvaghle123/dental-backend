import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { PrescriptionController } from './prescription.controller';
import { PrescriptionService } from './prescription.service';
import { Prescription } from './entities/prescription.model';
import { PrescriptionMedicine } from './entities/prescription-medicine.model';
import { Consultation } from '../consultation/entities/consultation.model';
import { Patient } from '../patient/entities/patient.model';
import { User } from '../auth/entities/user.model';
import { DoctorProfile } from '../doctor/entities/doctor-profile.model';
import { Branch } from '../organization/entities/branch.model';
import { MedicineMaster } from './entities/medicine-master.model';
import { ProcedureCatalog } from '../catalog/entities/procedure-catalog.model';
import { TreatmentPrescription } from './entities/treatment-prescription.model';
import { TreatmentPrescriptionController } from './treatment-prescription.controller';
import { TreatmentPrescriptionService } from './treatment-prescription.service';

@Module({
  imports: [
    SequelizeModule.forFeature([
      Prescription,
      PrescriptionMedicine,
      Consultation,
      Patient,
      User,
      DoctorProfile,
      Branch,
      MedicineMaster,
      ProcedureCatalog,
      TreatmentPrescription,
    ]),
  ],
  controllers: [PrescriptionController, TreatmentPrescriptionController],
  providers: [PrescriptionService, TreatmentPrescriptionService],
  exports: [SequelizeModule, PrescriptionService],
})
export class PrescriptionModule {}
