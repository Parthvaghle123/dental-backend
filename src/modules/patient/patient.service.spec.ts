import { HttpException } from '@nestjs/common';
import { Op } from 'sequelize';
import { PatientService } from './patient.service';
import { CreatePatientDto } from './dto/create-patient.dto';

const user = { sub: 'user-1', org_id: 'org-1' };
const existing = { id: 'p-1', first_name: 'JK', file_number: '000002' };
const dto = {
  first_name: 'New',
  last_name: 'Patient',
  mobile: '9999999999',
  gender: 'MALE',
  registration_branch_id: 'branch-1',
} as CreatePatientDto;

const setup = (duplicates: object[]) => {
  const transaction = { commit: jest.fn(), rollback: jest.fn() };
  const patientModel = {
    findAll: jest.fn().mockResolvedValue(duplicates),
    findOne: jest.fn().mockResolvedValue({ id: 'p-9', mobile: '8888888888' }),
    count: jest.fn().mockResolvedValue(2),
    create: jest.fn().mockResolvedValue({ id: 'p-new' }),
    update: jest.fn().mockResolvedValue([1]),
  };
  const deps = [
    patientModel,
    { findOne: jest.fn().mockResolvedValue({ id: 'branch-1' }) },
    {},
    {},
    {},
    {},
    {},
    { create: jest.fn() },
    { transaction: jest.fn().mockResolvedValue(transaction) },
    { checkFeatureLimits: jest.fn() },
  ] as unknown as ConstructorParameters<typeof PatientService>;
  const service = new PatientService(...deps);
  jest
    .spyOn(service, 'getPatientById')
    .mockResolvedValue({ id: 'p-9' } as never);
  return { service, patientModel, transaction };
};

const expectDuplicateError = async (promise: Promise<unknown>) => {
  const error = await promise.then(
    () => null,
    (e: HttpException) => e,
  );
  expect(error?.getStatus()).toBe(409);
  expect(error?.getResponse()).toMatchObject({
    error: 'DUPLICATE_MOBILE',
    data: { existing_patients: [existing] },
  });
};

describe('PatientService shared mobile numbers', () => {
  it('stops registration and returns the existing patients of the same clinic', async () => {
    const { service, patientModel, transaction } = setup([existing]);
    await expectDuplicateError(service.createPatient(user, dto));
    expect(patientModel.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { mobile: dto.mobile, organization_id: 'org-1' },
      }),
    );
    expect(patientModel.create).not.toHaveBeenCalled();
    expect(transaction.rollback).toHaveBeenCalled();
  });

  it('registers the patient once the shared number is confirmed', async () => {
    const { service, patientModel, transaction } = setup([existing]);
    await service.createPatient(user, { ...dto, allow_duplicate_mobile: true });
    expect(patientModel.create).toHaveBeenCalledTimes(1);
    expect(transaction.commit).toHaveBeenCalled();
  });

  it('registers normally when the number is unused', async () => {
    const { service, patientModel } = setup([]);
    await service.createPatient(user, dto);
    expect(patientModel.create).toHaveBeenCalledTimes(1);
  });

  it('stops an edit to a number used by someone else, ignoring the patient itself', async () => {
    const { service, patientModel } = setup([existing]);
    await expectDuplicateError(
      service.updatePatient(user, 'p-9', { mobile: dto.mobile }),
    );
    expect(patientModel.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          mobile: dto.mobile,
          organization_id: 'org-1',
          id: { [Op.ne]: 'p-9' },
        },
      }),
    );
    expect(patientModel.update).not.toHaveBeenCalled();
  });

  it('saves the edit once confirmed, without storing the confirmation flag', async () => {
    const { service, patientModel } = setup([existing]);
    await service.updatePatient(user, 'p-9', {
      mobile: dto.mobile,
      allow_duplicate_mobile: true,
    });
    expect(patientModel.update).toHaveBeenCalledWith(
      { mobile: dto.mobile },
      expect.anything(),
    );
  });
});
