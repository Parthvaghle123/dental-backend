import { getOffDayShifts } from './doctor-shifts';

describe('getOffDayShifts', () => {
  it('uses the widest hours of the other days', () => {
    expect(
      getOffDayShifts([
        { shift: 'MORNING', start_time: '10:00:00', end_time: '13:00:00' },
        { shift: 'MORNING', start_time: '09:30:00', end_time: '12:00:00' },
        { shift: 'EVENING', start_time: '05:00:00', end_time: '20:00:00' },
      ]),
    ).toEqual([
      { shift: 'MORNING', start_time: '09:30', end_time: '13:00' },
      { shift: 'EVENING', start_time: '17:00', end_time: '20:00' },
    ]);
  });

  it('offers only the shifts the doctor works', () => {
    expect(
      getOffDayShifts([
        { shift: 'MORNING', start_time: '09:00', end_time: '12:00' },
      ]),
    ).toEqual([{ shift: 'MORNING', start_time: '09:00', end_time: '12:00' }]);
  });

  it('falls back to clinic hours without any schedule', () => {
    expect(getOffDayShifts([])).toEqual([
      { shift: 'MORNING', start_time: '09:00', end_time: '13:00' },
      { shift: 'EVENING', start_time: '13:00', end_time: '21:00' },
    ]);
  });
});
