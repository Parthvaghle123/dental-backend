import { HttpException } from '@nestjs/common';
import { ConsultationService } from './consultation.service';

const user = { sub: 'user-1', org_id: 'org-1' };

const setup = (consultation: { is_completed: boolean } | null) => {
  const update = jest.fn();
  const findOne = jest
    .fn()
    .mockResolvedValue(consultation && { id: 'c-1', ...consultation, update });
  const deps = [{ findOne }] as unknown as ConstructorParameters<
    typeof ConsultationService
  >;
  return { service: new ConsultationService(...deps), findOne, update };
};

const statusOf = (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (e: HttpException) => e.getStatus(),
  );

describe('ConsultationService reopenConsultation', () => {
  it('reopens a completed consultation of the same clinic', async () => {
    const { service, findOne, update } = setup({ is_completed: true });
    const result = await service.reopenConsultation(user, 'c-1');
    expect(findOne).toHaveBeenCalledWith({
      where: { id: 'c-1', organization_id: 'org-1' },
    });
    expect(update).toHaveBeenCalledWith({ is_completed: false });
    expect(result.is_completed).toBe(false);
  });

  it('rejects a consultation that is already open', async () => {
    const { service, update } = setup({ is_completed: false });
    expect(await statusOf(service.reopenConsultation(user, 'c-1'))).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('returns 404 when the consultation is not in the clinic', async () => {
    const { service } = setup(null);
    expect(await statusOf(service.reopenConsultation(user, 'c-1'))).toBe(404);
  });
});
