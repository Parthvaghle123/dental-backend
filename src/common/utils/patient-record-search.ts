import { Op, WhereOptions } from 'sequelize';

const PATIENT_FIELDS = [
  '$patient.first_name$',
  '$patient.last_name$',
  '$patient.file_number$',
  '$patient.mobile$',
];

/**
 * Conditions for finding a patient's records. Every word must match one of the
 * fields, so "Jay Kumar" works although the name is stored in two columns.
 * The query using it must include the Patient model.
 */
export function buildPatientRecordSearch(
  search: unknown,
  recordFields: string[],
): WhereOptions[] {
  if (typeof search !== 'string') return [];
  const words = search.trim().split(/\s+/).filter(Boolean);
  return words.map((word) => {
    // A typed % or _ is text to find, not a wildcard; "#" is only how file numbers are shown
    const text = word.replace(/^#(?=.)/, '').replace(/[\\%_]/g, '\\$&');
    return {
      [Op.or]: [...PATIENT_FIELDS, ...recordFields].map((field) => ({
        [field]: { [Op.iLike]: `%${text}%` },
      })),
    };
  });
}
