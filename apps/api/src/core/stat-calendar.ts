/** UTC calendar arithmetic on `YYYY-MM-DD` days: no clock, no time zone, no Date outside this file. */

const MS_PER_DAY = 24 * 60 * 60 * 1000

const parse = (day: string): number => Date.parse(`${day}T00:00:00Z`)
const format = (ms: number): string => new Date(ms).toISOString().slice(0, 10)

export const addDays = (day: string, days: number): string => format(parse(day) + days * MS_PER_DAY)

/** ISO weekday: 1 Monday to 7 Sunday. */
export const isoWeekday = (day: string): number => new Date(parse(day)).getUTCDay() || 7

/** Months from `from` to `to` (both `YYYY-MM`): 0 for the same month, 12 for a year on, negative before. */
export const monthsApart = (from: string, to: string): number =>
  Number(to.slice(0, 4)) * 12 +
  Number(to.slice(5, 7)) -
  (Number(from.slice(0, 4)) * 12 + Number(from.slice(5, 7)))

/** The Monday of the day's week. */
export const mondayOf = (day: string): string => addDays(day, 1 - isoWeekday(day))

/** Every day from `from` to `to`, both included; empty when `from` is after `to`. */
export function daysFrom(from: string, to: string): string[] {
  const days: string[] = []
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day)
  return days
}

export type DayRange = { readonly from: string; readonly to: string }

/**
 * The last seven complete days, `today` left out as it still runs, and the seven before them. Seven days hold every
 * weekday once, so two spans compare like with like.
 */
export function completeWeeks(today: string): {
  readonly current: DayRange
  readonly previous: DayRange
} {
  return {
    current: { from: addDays(today, -7), to: addDays(today, -1) },
    previous: { from: addDays(today, -14), to: addDays(today, -8) },
  }
}

/**
 * The two spans of the week-over-week comparison. Working days are Monday to Friday in UTC and no public holiday is
 * considered. The current week counts from its Monday to `today` (all five days from Saturday on), the previous week
 * the same number of days from its own Monday: on a Wednesday, Monday to Wednesday of both.
 */
export function workingWeeks(today: string): {
  readonly workingDays: number
  readonly current: DayRange
  readonly previous: DayRange
} {
  const workingDays = Math.min(isoWeekday(today), 5)
  const monday = mondayOf(today)
  const before = addDays(monday, -7)
  return {
    workingDays,
    current: { from: monday, to: addDays(monday, workingDays - 1) },
    previous: { from: before, to: addDays(before, workingDays - 1) },
  }
}

/** The days from 24 December to 3 January, when teams are away and a low day says nothing. */
const isHolidaySeason = (day: string): boolean => {
  const monthDay = day.slice(5)
  return monthDay >= '12-24' || monthDay <= '01-03'
}

/** Monday to Friday in UTC, outside the holiday season: a day whose numbers can be called low. */
export const isCountedWorkingDay = (day: string): boolean =>
  isoWeekday(day) <= 5 && !isHolidaySeason(day)

/** The latest counted working day before `day`: across a weekend or the holidays, the one before them. */
export function previousCountedWorkingDay(day: string): string {
  let before = addDays(day, -1)
  while (!isCountedWorkingDay(before)) before = addDays(before, -1)
  return before
}
