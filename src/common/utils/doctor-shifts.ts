export interface DoctorShift {
  shift: string;
  start_time: string;
  end_time: string;
}

const DEFAULT_SHIFTS: DoctorShift[] = [
  { shift: 'MORNING', start_time: '09:00', end_time: '13:00' },
  { shift: 'EVENING', start_time: '13:00', end_time: '21:00' },
];

const toMinutes = (time: string, shift: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  // Evening shifts may be saved in 12-hour form (05:00 for 5 PM)
  const hours24 = shift === 'EVENING' && hours < 12 ? hours + 12 : hours;
  return hours24 * 60 + minutes;
};

const toTime = (total: number): string =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

/**
 * Hours offered on a day the doctor has not scheduled: the widest morning and
 * evening hours of their other days at the branch, or clinic defaults if none.
 */
export function getOffDayShifts(schedules: DoctorShift[]): DoctorShift[] {
  const shifts = ['MORNING', 'EVENING'].flatMap((shift) => {
    const sameShift = schedules.filter((s) => s.shift === shift);
    if (sameShift.length === 0) return [];
    const start = Math.min(
      ...sameShift.map((s) => toMinutes(s.start_time, shift)),
    );
    const end = Math.max(...sameShift.map((s) => toMinutes(s.end_time, shift)));
    if (start >= end) return [];
    return [{ shift, start_time: toTime(start), end_time: toTime(end) }];
  });
  return shifts.length > 0 ? shifts : DEFAULT_SHIFTS;
}
