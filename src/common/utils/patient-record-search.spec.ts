import { Op } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { buildPatientRecordSearch } from './patient-record-search';
import { Invoice } from '../../modules/billing/entities/invoice.model';
import { Consultation } from '../../modules/consultation/entities/consultation.model';
import { Patient } from '../../modules/patient/entities/patient.model';
import { TreatmentPlan } from '../../modules/treatment/entities/treatment-plan.model';

describe('buildPatientRecordSearch', () => {
  it('adds nothing when there is no usable search text', () => {
    for (const value of [undefined, '', '   ', ['a'], { a: 1 }]) {
      expect(buildPatientRecordSearch(value, ['title'])).toEqual([]);
    }
  });

  it('adds one condition per word', () => {
    expect(buildPatientRecordSearch(' Jay  Kumar ', ['title'])).toHaveLength(2);
  });

  describe('in the list queries', () => {
    const queries: string[] = [];

    beforeAll(() => {
      // Models only; no connection is opened because the query runner is replaced
      const sequelize = new Sequelize({
        dialect: 'postgres',
        logging: false,
        models: [`${__dirname}/../../modules/**/entities/!(support).model.ts`],
        modelMatch: (filename, member) =>
          filename.replace(/\.model$|-/g, '') === member.toLowerCase(),
      });
      jest.spyOn(sequelize, 'query').mockImplementation(((sql: string) => {
        queries.push(sql);
        return Promise.resolve([]);
      }) as never);
    });

    it.each([
      ['Consultation', Consultation, 'chief_complaint'],
      ['TreatmentPlan', TreatmentPlan, 'title'],
      ['Invoice', Invoice, 'invoice_number'],
    ])(
      'keeps the clinic filter and escapes input for %s',
      async (name, model, field) => {
        queries.length = 0;
        await (model as typeof Consultation).findAndCountAll({
          where: {
            organization_id: 'org-1',
            [Op.and]: buildPatientRecordSearch("#0001 O'x 5%", [field]),
          },
          include: [{ model: Patient, attributes: ['id'] }],
          limit: 10,
          offset: 0,
        });

        expect(queries).toHaveLength(2);
        for (const sql of queries) {
          expect(sql).toContain(`"${name}"."organization_id" = 'org-1'`);
          expect(sql).toContain(`"patient"."file_number" ILIKE '%0001%'`);
          expect(sql).toContain(`"${name}"."${field}" ILIKE`);
          expect(sql).toContain(`O''x`);
          expect(sql).toContain(String.raw`5\%`);
          expect(sql).toContain('JOIN "patients" AS "patient"');
          expect(sql).not.toMatch(/FROM \(SELECT/);
        }
        expect(queries.some((sql) => sql.includes('LIMIT 10'))).toBe(true);
      },
    );
  });
});
