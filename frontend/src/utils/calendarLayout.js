import { toDateKey } from "./format.js";

export const HU_WEEKDAYS_SHORT = ["H", "K", "Sze", "Cs", "P", "Szo", "V"];
export const HU_WEEKDAYS_LONG = [
  "Hétfő",
  "Kedd",
  "Szerda",
  "Csütörtök",
  "Péntek",
  "Szombat",
  "Vasárnap",
];

/**
 * Returns local midnight for a Date or date string.
 */
export function startOfDay(dateInput) {
  const d = new Date(dateInput);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Returns a new local Date shifted by `days`.
 */
export function addDays(dateInput, days) {
  const d = startOfDay(dateInput);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Returns Monday 00:00 of the ISO week containing `dateInput`.
 */
export function startOfWeek(dateInput) {
  const d = startOfDay(dateInput);
  const day = d.getDay(); // 0 = Sunday, 1 = Monday, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Builds the 7 days (Mon..Sun) for the week containing `anchorDate`.
 */
export function getWeekDays(anchorDate) {
  const monday = startOfWeek(anchorDate);
  const todayKey = toDateKey(new Date());

  return Array.from({ length: 7 }, (_, idx) => {
    const date = addDays(monday, idx);
    const dateKey = toDateKey(date);
    return {
      date,
      dateKey,
      dayNumber: date.getDate(),
      weekdayShort: HU_WEEKDAYS_SHORT[idx],
      weekdayLong: HU_WEEKDAYS_LONG[idx],
      isToday: dateKey === todayKey,
      isWeekend: idx >= 5,
    };
  });
}

/**
 * Builds a Monday-first month calendar grid (35 or 42 cells).
 */
export function getMonthGrid(anchorDate) {
  const d = startOfDay(anchorDate);
  const year = d.getFullYear();
  const month = d.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const lastOfMonth = new Date(year, month + 1, 0);

  const gridStart = startOfWeek(firstOfMonth);
  const lastWeekStart = startOfWeek(lastOfMonth);
  const gridEnd = addDays(lastWeekStart, 6);

  const todayKey = toDateKey(new Date());
  const days = [];
  let cursor = gridStart;

  while (cursor <= gridEnd) {
    const dateKey = toDateKey(cursor);
    const dayIndex = (cursor.getDay() + 6) % 7;
    days.push({
      date: new Date(cursor.getTime()),
      dateKey,
      dayNumber: cursor.getDate(),
      isCurrentMonth: cursor.getMonth() === month,
      isToday: dateKey === todayKey,
      isWeekend: dayIndex >= 5,
    });
    cursor = addDays(cursor, 1);
  }

  return days;
}

/**
 * Picks the best initial date for the calendar:
 * first upcoming lesson date (>= today), or latest lesson date if all are past, or today.
 */
export function pickInitialCalendarDate(lessons) {
  if (!Array.isArray(lessons) || lessons.length === 0) {
    return startOfDay(new Date());
  }

  const valid = lessons
    .map((l) => new Date(l.startTime))
    .filter((d) => !Number.isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime());

  if (valid.length === 0) {
    return startOfDay(new Date());
  }

  const todayStart = startOfDay(new Date());
  const upcoming = valid.find((d) => d >= todayStart);
  return startOfDay(upcoming || valid[valid.length - 1]);
}

/**
 * Computes [startHour, endHour] covering all provided lessons while keeping
 * at least [defaultStart, defaultEnd].
 */
export function computeVisibleHourRange(lessons, defaultStart = 8, defaultEnd = 16) {
  let minHour = defaultStart;
  let maxHour = defaultEnd;

  for (const lesson of lessons || []) {
    const start = new Date(lesson.startTime);
    const end = new Date(lesson.endTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) continue;

    const sHour = start.getHours();
    const eHour = end.getMinutes() > 0 ? end.getHours() + 1 : end.getHours();

    if (sHour < minHour) minHour = sHour;
    if (eHour > maxHour) maxHour = eHour;
  }

  return {
    startHour: Math.max(0, minHour),
    endHour: Math.min(24, Math.max(minHour + 1, maxHour)),
  };
}

/**
 * Lays out overlapping events on a single day into side-by-side columns
 * (similar to Google Calendar / Apple Calendar).
 */
export function computeDayEventLayout(dayLessons) {
  const normalized = (dayLessons || [])
    .map((lesson) => {
      const start = new Date(lesson.startTime);
      const end = new Date(lesson.endTime);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;

      const startMinutes = start.getHours() * 60 + start.getMinutes();
      const rawEnd = end.getHours() * 60 + end.getMinutes();
      const endMinutes = Math.max(startMinutes + 25, rawEnd > startMinutes ? rawEnd : startMinutes + 45);

      return { lesson, startMinutes, endMinutes };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.startMinutes !== b.startMinutes) return a.startMinutes - b.startMinutes;
      return b.endMinutes - a.endMinutes;
    });

  if (normalized.length === 0) return [];

  // Partition into connected overlap clusters
  const clusters = [];
  let currentCluster = [normalized[0]];
  let clusterEnd = normalized[0].endMinutes;

  for (let i = 1; i < normalized.length; i += 1) {
    const item = normalized[i];
    if (item.startMinutes < clusterEnd) {
      currentCluster.push(item);
      if (item.endMinutes > clusterEnd) clusterEnd = item.endMinutes;
    } else {
      clusters.push(currentCluster);
      currentCluster = [item];
      clusterEnd = item.endMinutes;
    }
  }
  clusters.push(currentCluster);

  const positioned = [];

  for (const cluster of clusters) {
    // Greedy column assignment within the cluster
    const colEndTimes = [];
    const withCol = cluster.map((item) => {
      let colIndex = colEndTimes.findIndex((endTime) => endTime <= item.startMinutes);
      if (colIndex === -1) {
        colIndex = colEndTimes.length;
        colEndTimes.push(item.endMinutes);
      } else {
        colEndTimes[colIndex] = item.endMinutes;
      }
      return { ...item, colIndex };
    });

    const colCount = colEndTimes.length;
    for (const item of withCol) {
      positioned.push({ ...item, colCount });
    }
  }

  return positioned;
}
