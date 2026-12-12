import {
  addDays,
  isDay,
  localDay,
  mondayOf,
  toLocalDate,
  weekFrom,
} from './days';

describe('days', () => {
  it('adds days across months, years and leap days', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2027-01-02', -3)).toBe('2026-12-30');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('never skips or repeats a day when the clocks change', () => {
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26');
  });

  it.each([
    ['2026-12-14', '2026-12-14'],
    ['2026-12-16', '2026-12-14'],
    ['2026-12-20', '2026-12-14'],
    ['2027-01-01', '2026-12-28'],
  ])('finds the Monday of %s', (day, monday) => {
    expect(mondayOf(day)).toBe(monday);
  });

  it('lists the days of a week', () => {
    const week = weekFrom('2026-12-28');

    expect(week).toHaveLength(7);
    expect(week[0]).toBe('2026-12-28');
    expect(week[6]).toBe('2027-01-03');
  });

  it.each([
    ['2026-12-14', true],
    ['2026-02-30', false],
    ['2026-13-01', false],
    ['0026-12-14', false],
    ['2026-12-14T10:00', false],
    ['tomorrow', false],
    ['', false],
    [undefined, false],
  ])('tells whether %s is a day', (text, expected) => {
    expect(isDay(text)).toBe(expected);
  });

  it('keeps the local day, at any hour', () => {
    expect(localDay(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(localDay(toLocalDate('2026-12-14'))).toBe('2026-12-14');
  });
});
