import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Prescription } from './entities/prescription.model';
import { PrescriptionMedicine } from './entities/prescription-medicine.model';
import { Consultation } from '../consultation/entities/consultation.model';
import { Patient } from '../patient/entities/patient.model';
import { User } from '../auth/entities/user.model';
import { DoctorProfile } from '../doctor/entities/doctor-profile.model';
import { Branch } from '../organization/entities/branch.model';
import { TreatmentPlan } from '../treatment/entities/treatment-plan.model';
import { TreatmentPlanPhase } from '../treatment/entities/treatment-plan-phase.model';
import { MedicineMaster } from './entities/medicine-master.model';
import {
  TreatmentPrescription,
  TreatmentPrescriptionMedicine,
} from './entities/treatment-prescription.model';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';

@Injectable()
export class PrescriptionService {
  private readonly logger = new Logger(PrescriptionService.name);

  constructor(
    @InjectModel(Prescription) private prescriptionModel: typeof Prescription,
    @InjectModel(PrescriptionMedicine)
    private prescriptionMedicineModel: typeof PrescriptionMedicine,
    @InjectModel(Consultation) private consultationModel: typeof Consultation,
    @InjectModel(Patient) private patientModel: typeof Patient,
    @InjectModel(User) private userModel: typeof User,
    @InjectModel(DoctorProfile)
    private doctorProfileModel: typeof DoctorProfile,
    @InjectModel(Branch) private branchModel: typeof Branch,
    @InjectModel(MedicineMaster)
    private medicineMasterModel: typeof MedicineMaster,
    @InjectModel(TreatmentPrescription)
    private treatmentPrescriptionModel: typeof TreatmentPrescription,
    private sequelize: Sequelize,
  ) {}

  private async buildPrescriptionResponse(prescription: Prescription) {
    const [response] = await this.buildPrescriptionResponses([prescription]);
    return response;
  }

  private async buildPrescriptionResponses(prescriptions: Prescription[]) {
    if (prescriptions.length === 0) return [];

    const uniqueIds = (ids: (string | null | undefined)[]) => [
      ...new Set(ids.filter((id): id is string => Boolean(id))),
    ];
    const byId = <T extends { id: string }>(rows: T[]) =>
      new Map(rows.map((row) => [row.id, row]));

    const consultationIds = uniqueIds(
      prescriptions.map((p) => p.consultation_id),
    );
    const phaseIds = uniqueIds(
      prescriptions.map((p) => p.treatment_plan_phase_id),
    );

    const [consultationRows, phaseRows] = await Promise.all([
      consultationIds.length
        ? this.consultationModel.findAll({
            where: { id: consultationIds },
          })
        : [],
      phaseIds.length
        ? (
            this.sequelize.models
              .TreatmentPlanPhase as typeof TreatmentPlanPhase
          ).findAll({
            where: { id: phaseIds },
            include: [
              {
                model: this.sequelize.models
                  .TreatmentPlan as typeof TreatmentPlan,
                as: 'treatment_plan',
              },
            ],
          })
        : [],
    ]);
    const consultations = byId(consultationRows);
    const phases = byId(phaseRows);

    const planConsultationIds = uniqueIds(
      phaseRows.map((phase) => phase.treatment_plan?.consultation_id),
    ).filter((id) => !consultations.has(id));
    if (planConsultationIds.length) {
      const rows = await this.consultationModel.findAll({
        where: { id: planConsultationIds },
      });
      rows.forEach((row) => consultations.set(row.id, row));
    }

    const contexts = prescriptions.map((prescription) => {
      const consultation = consultations.get(prescription.consultation_id);
      const plan = phases.get(
        prescription.treatment_plan_phase_id,
      )?.treatment_plan;

      if (prescription.consultation_id) {
        const doctorSource =
          consultation ?? consultations.get(plan?.consultation_id ?? '');
        return {
          prescription,
          branchId: consultation?.branch_id,
          consultationDate:
            consultation?.consultation_date || consultation?.created_at,
          doctorId: doctorSource?.doctor_id ?? prescription.doctor_id,
        };
      }

      return {
        prescription,
        branchId: plan?.branch_id,
        consultationDate: prescription.treatment_plan_phase_id
          ? prescription.created_at
          : null,
        doctorId:
          consultations.get(plan?.consultation_id ?? '')?.doctor_id ??
          prescription.doctor_id,
      };
    });

    const doctorIds = uniqueIds(contexts.map((c) => c.doctorId));
    const branchIds = uniqueIds(contexts.map((c) => c.branchId));

    const [patientRows, doctorRows, profileRows, branchRows, medicineRows] =
      await Promise.all([
        this.patientModel.findAll({
          where: { id: uniqueIds(prescriptions.map((p) => p.patient_id)) },
        }),
        this.userModel.findAll({ where: { id: doctorIds } }),
        this.doctorProfileModel.findAll({
          where: { user_id: doctorIds },
        }),
        branchIds.length
          ? this.branchModel.findAll({ where: { id: branchIds } })
          : [],
        this.prescriptionMedicineModel.findAll({
          where: { prescription_id: prescriptions.map((p) => p.id) },
          order: [['sort_order', 'ASC']],
        }),
      ]);
    const patients = byId(patientRows);
    const doctors = byId(doctorRows);
    const branches = byId(branchRows);
    const profiles = new Map(profileRows.map((row) => [row.user_id, row]));

    return contexts.map(
      ({ prescription, branchId, consultationDate, doctorId }) =>
        this.formatPrescription(
          prescription,
          consultationDate,
          patients.get(prescription.patient_id),
          doctors.get(doctorId),
          profiles.get(doctorId),
          branches.get(branchId ?? ''),
          medicineRows.filter((m) => m.prescription_id === prescription.id),
        ),
    );
  }

  private formatPrescription(
    prescription: Prescription,
    consultationDate: Date | string | null | undefined,
    patient: Patient | undefined,
    doctor: User | undefined,
    doctorProfile: DoctorProfile | undefined,
    branch: Branch | undefined,
    medicines: PrescriptionMedicine[],
  ) {
    return {
      id: prescription.id,
      advice: prescription.advice || null,
      consultation_id: prescription.consultation_id || null,
      treatment_plan_phase_id: prescription.treatment_plan_phase_id || null,
      treatment_prescription_id: prescription.treatment_prescription_id || null,
      consultation_date: consultationDate,
      patient: {
        id: patient?.id,
        file_number: patient?.file_number,
        first_name: patient?.first_name,
        last_name: patient?.last_name,
        mobile: patient?.mobile,
        age: patient?.age,
        gender: patient?.gender,
      },
      doctor: {
        id: doctor?.id,
        first_name: doctor?.first_name,
        last_name: doctor?.last_name,
        qualification: doctorProfile?.qualification || null,
        registration_number: doctorProfile?.registration_number || null,
        signature_url: doctorProfile?.signature_url || null,
      },
      branch: {
        id: branch?.id,
        name: branch?.name,
        city: branch?.city,
        phone: branch?.phone,
        address: branch?.address || null,
        state: branch?.state || null,
        logo_url: branch?.logo_url || null,
      },
      medicines: medicines.map((m) => ({
        id: m.id,
        medicine_name: m.medicine_name,
        dosage: m.dosage,
        quantity: m.quantity,
        duration_days: m.duration_days,
        timing: m.timing,
        sort_order: m.sort_order,
      })),
      created_at: prescription.created_at,
    };
  }

  private async insertPrescription(
    values: {
      consultation_id: string | null;
      treatment_plan_phase_id: string | null;
      treatment_prescription_id?: string;
      patient_id: string | null;
      doctor_id: string;
      advice: string | null;
    },
    medicines: TreatmentPrescriptionMedicine[],
    transaction: Transaction,
  ) {
    const created = await this.prescriptionModel.create(values, {
      transaction,
    });

    await this.prescriptionMedicineModel.bulkCreate(
      medicines.map((med, index) => ({
        prescription_id: created.id,
        medicine_name: med.medicine_name,
        dosage: med.dosage,
        quantity: med.quantity,
        duration_days: med.duration_days,
        timing: med.timing,
        sort_order: index + 1,
      })),
      { transaction },
    );

    for (const med of medicines) {
      const medicineMaster = await this.medicineMasterModel.findOne({
        where: { name: med.medicine_name },
        transaction,
      });
      await medicineMaster?.decrement('stock_quantity', {
        by: med.quantity || 0,
        transaction,
      });
    }

    return created;
  }

  /**
   * Gives each new phase the prescription saved for its treatment. A treatment
   * repeated in the plan is prescribed once, so the patient does not get the
   * same medicines twice.
   */
  async addTreatmentPrescriptions(
    plan: TreatmentPlan,
    newPhases: TreatmentPlanPhase[],
    userId: string,
    transaction: Transaction,
  ) {
    const procedureIds = newPhases.map((p) => p.procedure_id).filter(Boolean);
    if (procedureIds.length === 0) return;

    const templates = await this.treatmentPrescriptionModel.findAll({
      where: {
        organization_id: plan.organization_id,
        procedure_id: procedureIds,
      },
      transaction,
    });
    if (templates.length === 0) return;

    const planPhases = await (
      this.sequelize.models.TreatmentPlanPhase as typeof TreatmentPlanPhase
    ).findAll({ where: { treatment_plan_id: plan.id }, transaction });
    const existing = await this.prescriptionModel.findAll({
      where: { treatment_plan_phase_id: planPhases.map((p) => p.id) },
      transaction,
    });
    const consultation = plan.consultation_id
      ? await this.consultationModel.findOne({
          where: {
            id: plan.consultation_id,
            organization_id: plan.organization_id,
          },
          transaction,
        })
      : null;

    const prescribedPhaseIds = new Set(
      existing.map((p) => p.treatment_plan_phase_id),
    );
    const usedTemplateIds = new Set(
      existing.map((p) => p.treatment_prescription_id),
    );

    for (const phase of newPhases) {
      const template = templates.find(
        (t) => t.procedure_id === phase.procedure_id,
      );
      if (
        !template ||
        usedTemplateIds.has(template.id) ||
        prescribedPhaseIds.has(phase.id)
      )
        continue;

      usedTemplateIds.add(template.id);
      await this.insertPrescription(
        {
          consultation_id: null,
          treatment_plan_phase_id: phase.id,
          treatment_prescription_id: template.id,
          patient_id: plan.patient_id,
          doctor_id: consultation?.doctor_id ?? userId,
          advice: template.advice,
        },
        template.medicines,
        transaction,
      );
    }
  }

  /**
   * Before a phase is removed, its automatic prescription moves to another phase
   * of the same treatment, or is deleted when the plan has none left.
   */
  async releaseTreatmentPrescription(
    phase: TreatmentPlanPhase,
    transaction: Transaction,
  ) {
    const prescription = await this.prescriptionModel.findOne({
      where: { treatment_plan_phase_id: phase.id },
      transaction,
    });
    if (!prescription?.treatment_prescription_id) return;

    const siblings = await (
      this.sequelize.models.TreatmentPlanPhase as typeof TreatmentPlanPhase
    ).findAll({
      where: {
        treatment_plan_id: phase.treatment_plan_id,
        procedure_id: phase.procedure_id,
      },
      order: [['phase_number', 'ASC']],
      transaction,
    });
    const taken = await this.prescriptionModel.findAll({
      where: { treatment_plan_phase_id: siblings.map((p) => p.id) },
      transaction,
    });
    const next = siblings.find(
      (p) => !taken.some((t) => t.treatment_plan_phase_id === p.id),
    );
    if (next) {
      await prescription.update(
        { treatment_plan_phase_id: next.id },
        { transaction },
      );
      return;
    }

    await this.prescriptionMedicineModel.destroy({
      where: { prescription_id: prescription.id },
      transaction,
    });
    await prescription.destroy({ transaction });
  }

  async createPrescription(user: any, dto: CreatePrescriptionDto) {
    try {
      if (!dto.consultation_id && !dto.treatment_plan_phase_id) {
        throw new BadRequestException(
          'Either consultation_id or treatment_plan_phase_id must be provided.',
        );
      }

      let targetPatientId = null;
      let targetDoctorId = user.sub; // The user making the request is the doctor prescribing

      if (dto.consultation_id) {
        const consultation: any = await this.consultationModel.findOne({
          where: { id: dto.consultation_id, organization_id: user.org_id },
        });

        if (!consultation)
          throw new NotFoundException('Consultation not found.');
        if (consultation.is_completed)
          throw new BadRequestException(
            'Cannot add prescription to a completed consultation.',
          );

        const existing = await this.prescriptionModel.findOne({
          where: { consultation_id: dto.consultation_id },
        });
        if (existing)
          throw new BadRequestException(
            'A prescription already exists for this consultation. Use update to modify it.',
          );

        targetPatientId = consultation.patient_id;
        targetDoctorId = consultation.doctor_id;
      } else if (dto.treatment_plan_phase_id) {
        if (!dto.treatment_plan_id) {
          throw new BadRequestException(
            'treatment_plan_id is required when treatment_plan_phase_id is provided.',
          );
        }

        const TPPhase = this.sequelize.models.TreatmentPlanPhase;
        const TP = this.sequelize.models.TreatmentPlan;

        // Verify the treatment plan exists and belongs to this org
        const treatmentPlan: any = await TP.findOne({
          where: { id: dto.treatment_plan_id, organization_id: user.org_id },
        });
        if (!treatmentPlan)
          throw new NotFoundException('Treatment Plan not found.');

        // Verify the phase exists and belongs to this treatment plan
        const phase: any = await TPPhase.findOne({
          where: {
            id: dto.treatment_plan_phase_id,
            treatment_plan_id: dto.treatment_plan_id,
          },
        });
        if (!phase)
          throw new NotFoundException(
            'Treatment Plan Phase not found or does not belong to the specified Treatment Plan.',
          );

        const existing = await this.prescriptionModel.findOne({
          where: { treatment_plan_phase_id: dto.treatment_plan_phase_id },
        });
        if (existing)
          throw new BadRequestException(
            'A prescription already exists for this phase. Use update to modify it.',
          );

        targetPatientId = treatmentPlan.patient_id;
      }

      if (!dto.medicines || dto.medicines.length === 0) {
        throw new BadRequestException('At least one medicine is required.');
      }

      const allowedTiming = [
        'After Meal',
        'Before Meal',
        'Sublingual',
        'As Required',
      ];
      for (let i = 0; i < dto.medicines.length; i++) {
        if (!allowedTiming.includes(dto.medicines[i].timing)) {
          throw new BadRequestException(
            `Invalid timing value for medicine ${i}. Must be After Meal, Before Meal, Sublingual or As Required.`,
          );
        }
      }

      const prescription = await this.sequelize.transaction((t) => {
        return this.insertPrescription(
          {
            consultation_id: dto.consultation_id || null,
            treatment_plan_phase_id: dto.treatment_plan_phase_id || null,
            patient_id: targetPatientId,
            doctor_id: targetDoctorId,
            advice: dto.advice || null,
          },
          dto.medicines,
          t,
        );
      });

      return await this.buildPrescriptionResponse(prescription);
    } catch (error) {
      this.logger.error(
        `Create Prescription Error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      )
        throw error;
      throw new InternalServerErrorException('Failed to create prescription.');
    }
  }

  async updatePrescription(id: string, user: any, dto: UpdatePrescriptionDto) {
    const t = await this.sequelize.transaction();
    try {
      const prescription = await this.prescriptionModel.findOne({
        where: { id },
      });

      if (!prescription) {
        throw new NotFoundException('Prescription not found.');
      }

      // Verify organization ownership
      if (prescription.consultation_id) {
        const consultation: any = await this.consultationModel.findOne({
          where: { id: prescription.consultation_id },
        });
        if (!consultation || consultation.organization_id !== user.org_id) {
          throw new NotFoundException('Prescription not found.');
        }
        if (user.role === 'DOCTOR' && consultation.doctor_id !== user.sub) {
          throw new ForbiddenException(
            'You can only update prescriptions for your own consultations.',
          );
        }
      } else if (prescription.treatment_plan_phase_id) {
        const TPPhase = this.sequelize.models.TreatmentPlanPhase;
        const TP = this.sequelize.models.TreatmentPlan;
        const phase: any = await TPPhase.findByPk(
          prescription.treatment_plan_phase_id,
          {
            include: [
              {
                model: TP,
                as: 'treatment_plan',
                where: { organization_id: user.org_id },
              },
            ],
          },
        );
        if (!phase) {
          throw new NotFoundException('Prescription not found.');
        }
        if (user.role === 'DOCTOR' && prescription.doctor_id !== user.sub) {
          throw new ForbiddenException(
            'You can only update prescriptions for your own phases.',
          );
        }
      }

      if (dto.advice !== undefined) {
        await prescription.update({ advice: dto.advice }, { transaction: t });
      }

      if (dto.medicines && dto.medicines.length > 0) {
        await this.prescriptionMedicineModel.destroy({
          where: { prescription_id: prescription.id },
          transaction: t,
        });

        const medicinesData = dto.medicines.map((m, index) => ({
          prescription_id: prescription.id,
          medicine_name: m.medicine_name,
          dosage: m.dosage,
          quantity: m.quantity,
          duration_days: m.duration_days,
          timing: m.timing,
          sort_order: index + 1,
        }));
        await this.prescriptionMedicineModel.bulkCreate(medicinesData, {
          transaction: t,
        });
      }

      await t.commit();

      return this.getPrescriptionById(id, user);
    } catch (error) {
      await t.rollback();
      this.logger.error(
        `Update Prescription Error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      )
        throw error;
      throw new InternalServerErrorException('Failed to update prescription.');
    }
  }

  async deletePrescription(id: string, user: any) {
    const t = await this.sequelize.transaction();
    try {
      const prescription = await this.prescriptionModel.findOne({
        where: { id },
      });

      if (!prescription) {
        throw new NotFoundException('Prescription not found.');
      }

      // Verify organization ownership
      if (prescription.consultation_id) {
        const consultation: any = await this.consultationModel.findOne({
          where: { id: prescription.consultation_id },
        });
        if (!consultation || consultation.organization_id !== user.org_id) {
          throw new NotFoundException('Prescription not found.');
        }
        if (user.role === 'DOCTOR' && consultation.doctor_id !== user.sub) {
          throw new ForbiddenException(
            'You can only delete prescriptions for your own consultations.',
          );
        }
      } else if (prescription.treatment_plan_phase_id) {
        const TPPhase = this.sequelize.models.TreatmentPlanPhase;
        const TP = this.sequelize.models.TreatmentPlan;
        const phase: any = await TPPhase.findByPk(
          prescription.treatment_plan_phase_id,
          {
            include: [
              {
                model: TP,
                as: 'treatment_plan',
                where: { organization_id: user.org_id },
              },
            ],
          },
        );
        if (!phase) {
          throw new NotFoundException('Prescription not found.');
        }
        if (user.role === 'DOCTOR' && prescription.doctor_id !== user.sub) {
          throw new ForbiddenException(
            'You can only delete prescriptions for your own phases.',
          );
        }
      }

      // We should restore stock logic here if needed, but for MVP deletion of medicines is fine
      await this.prescriptionMedicineModel.destroy({
        where: { prescription_id: prescription.id },
        transaction: t,
      });

      await prescription.destroy({ transaction: t });
      await t.commit();

      return true;
    } catch (error) {
      await t.rollback();
      this.logger.error(
        `Delete Prescription Error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      )
        throw error;
      throw new InternalServerErrorException('Failed to delete prescription.');
    }
  }

  async getPrescriptionById(id: string, user: any) {
    try {
      const prescription = await this.prescriptionModel.findOne({
        where: { id },
        include: [
          {
            model: this.patientModel,
            attributes: [],
            where: { organization_id: user.org_id },
            required: true,
          },
        ],
      });
      if (!prescription) {
        throw new NotFoundException('Prescription not found.');
      }

      const consultation: any = await this.consultationModel.findOne({
        where: { id: prescription.consultation_id },
      });

      // It's possible the prescription is for a phase and has no consultation.
      if (!consultation && !prescription.treatment_plan_phase_id) {
        throw new NotFoundException('Prescription not found.');
      }

      return await this.buildPrescriptionResponse(prescription);
    } catch (error) {
      this.logger.error(
        `Get Prescription By Id Error: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch prescription.');
    }
  }

  async getPrescriptionByConsultationId(user: any, consultationId: string) {
    try {
      const consultation = await this.consultationModel.findOne({
        where: { id: consultationId, organization_id: user.org_id },
      });

      if (!consultation) {
        throw new NotFoundException('Consultation not found.');
      }

      const prescription = await this.prescriptionModel.findOne({
        where: { consultation_id: consultationId },
      });

      if (!prescription) {
        throw new NotFoundException(
          'Prescription not found for this consultation.',
        );
      }

      return await this.buildPrescriptionResponse(prescription);
    } catch (error) {
      this.logger.error(
        `Get Prescription By Consultation Error: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch prescription.');
    }
  }

  async getPrescriptionByPhaseId(user: any, phaseId: string) {
    try {
      const TPPhase = this.sequelize.models.TreatmentPlanPhase;
      const TP = this.sequelize.models.TreatmentPlan;

      const phase: any = await TPPhase.findByPk(phaseId, {
        include: [
          {
            model: TP,
            as: 'treatment_plan',
            where: { organization_id: user.org_id },
          },
        ],
      });

      if (!phase) {
        throw new NotFoundException('Treatment Plan Phase not found.');
      }

      const prescription = await this.prescriptionModel.findOne({
        where: { treatment_plan_phase_id: phaseId },
      });

      if (!prescription) {
        throw new NotFoundException('Prescription not found for this phase.');
      }

      return await this.buildPrescriptionResponse(prescription);
    } catch (error) {
      this.logger.error(
        `Get Prescription By Phase Error: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch prescription.');
    }
  }

  async getPrescriptions(user: any, filters: any) {
    try {
      const whereClause: any = {};

      if (filters.patient_id) {
        whereClause.patient_id = filters.patient_id;
      }
      if (filters.consultation_id) {
        whereClause.consultation_id = filters.consultation_id;
      }
      if (filters.treatment_plan_phase_id) {
        whereClause.treatment_plan_phase_id = filters.treatment_plan_phase_id;
      }

      if (user.role === 'DOCTOR') {
        whereClause.doctor_id = user.sub;
      }

      const prescriptions = await this.prescriptionModel.findAll({
        where: whereClause,
        include: [
          {
            model: this.patientModel,
            attributes: [],
            where: { organization_id: user.org_id },
            required: true,
          },
        ],
        order: [['created_at', 'DESC']],
      });

      return await this.buildPrescriptionResponses(prescriptions);
    } catch (error) {
      this.logger.error(
        `Get Prescriptions Error: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to fetch prescriptions.');
    }
  }
}
