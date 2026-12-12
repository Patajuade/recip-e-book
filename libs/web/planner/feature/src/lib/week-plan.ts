import { MealMoment, PlanEntry } from '@recip-e-book/web-planner-models';

/** A moment of the user, or everything planned without one (`id` and `name` null). */
export interface PlanSlot {
  id: string | null;
  name: string | null;
}

export interface WeekPlan {
  slots: PlanSlot[];
  days: { day: string; slots: (PlanSlot & { entries: PlanEntry[] })[] }[];
}

/**
 * Places the entries by day and moment. Entries without a moment (their moment was deleted)
 * get a last slot, shown only when the week has some, or when the user has no moment at all.
 */
export function planWeek(
  days: string[],
  moments: MealMoment[],
  entries: PlanEntry[],
): WeekPlan {
  const known = new Set(moments.map((moment) => moment.id));
  const slotOf = (entry: PlanEntry) =>
    entry.momentId !== null && known.has(entry.momentId)
      ? entry.momentId
      : null;

  const slots: PlanSlot[] = moments.map(({ id, name }) => ({ id, name }));
  if (
    moments.length === 0 ||
    entries.some((entry) => slotOf(entry) === null && days.includes(entry.date))
  ) {
    slots.push({ id: null, name: null });
  }

  return {
    slots,
    days: days.map((day) => ({
      day,
      slots: slots.map((slot) => ({
        ...slot,
        entries: entries.filter(
          (entry) => entry.date === day && slotOf(entry) === slot.id,
        ),
      })),
    })),
  };
}
