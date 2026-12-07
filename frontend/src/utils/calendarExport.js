const SCHOOL_NAME = "Siófoki SZC Mathiász János Technikum";

/**
 * Formats a Date (or ISO string) into RFC 5545 UTC format: YYYYMMDDTHHMMSSZ.
 */
export function formatIcsUtcDate(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";

  const yyyy = String(date.getUTCFullYear()).padStart(4, "0");
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const min = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");

  return `${yyyy}${mm}${dd}T${hh}${min}${ss}Z`;
}

/**
 * Escapes special characters in RFC 5545 TEXT values.
 */
export function escapeIcsText(value) {
  if (!value) return "";
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\r\n/g, "\\n")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Folds an iCalendar content line to <= 75 UTF-8 octets per RFC 5545 Section 3.1
 * without splitting multi-byte UTF-8 characters.
 */
export function foldIcsLine(line) {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const chunks = [];
  let current = "";
  let currentBytes = 0;
  let limit = 75;

  for (const char of line) {
    const charBytes = encoder.encode(char).length;
    if (currentBytes + charBytes > limit && current.length > 0) {
      chunks.push(current);
      current = ` ${char}`;
      currentBytes = 1 + charBytes;
      limit = 75;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }

  if (current.length > 0) {
    chunks.push(current);
  }

  return chunks.join("\r\n");
}

function formatLessonLocation(room) {
  const trimmed = (room || "").trim();
  if (!trimmed) return SCHOOL_NAME;
  const hasRoomWord = /terem/i.test(trimmed);
  return `${SCHOOL_NAME}, ${hasRoomWord ? trimmed : `${trimmed} terem`}`;
}

function formatLessonDescription(lesson) {
  const parts = [];
  if (lesson.major) parts.push(`Szak: ${lesson.major}`);
  if (lesson.teacher) parts.push(`Tanár: ${lesson.teacher}`);
  if (lesson.room) parts.push(`Terem: ${lesson.room}`);
  if (lesson.description) parts.push("", lesson.description.trim());
  parts.push("", `${SCHOOL_NAME} – Nyílt Nap`);
  return parts.join("\n");
}

function buildVEventLines(lesson, dtStamp) {
  const startUtc = formatIcsUtcDate(lesson.startTime);
  const endUtc = formatIcsUtcDate(lesson.endTime);
  if (!startUtc || !endUtc) return [];

  const summary = lesson.subject || "Nyílt óra";
  const location = formatLessonLocation(lesson.room);
  const description = formatLessonDescription(lesson);
  const uid = `mathiasz-lesson-${lesson.id ?? Math.random().toString(36).slice(2)}@mathiasz-nyiltnap.hu`;

  return [
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${startUtc}`,
    `DTEND:${endUtc}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`Emlékeztető: ${summary}`)}`,
    "TRIGGER:-PT15M",
    "END:VALARM",
    "END:VEVENT",
  ];
}

/**
 * Generates an RFC 5545 compliant .ics file string for one or more lessons.
 */
export function generateLessonsIcs(lessons, calendarName = "Mathiász Nyílt Nap – Órarend") {
  const list = Array.isArray(lessons) ? lessons : [lessons];
  const dtStamp = formatIcsUtcDate(new Date());

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mathiasz Janos Technikum//Nyilt Nap//HU",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
  ];

  for (const lesson of list) {
    lines.push(...buildVEventLines(lesson, dtStamp));
  }

  lines.push("END:VCALENDAR");

  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

function slugifyFilename(text) {
  return String(text || "nyilt-ora")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "nyilt-ora";
}

/**
 * Triggers browser download of an .ics file for a single lesson.
 */
export function downloadLessonIcs(lesson) {
  const content = generateLessonsIcs([lesson], `Mathiász Nyílt Nap – ${lesson.subject || "Óra"}`);
  const filename = `mathiasz-${slugifyFilename(lesson.subject)}.ics`;
  triggerIcsDownload(content, filename);
}

/**
 * Triggers browser download of an .ics file containing multiple lessons.
 */
export function downloadScheduleIcs(lessons, filename = "mathiasz-sajat-orarend.ics") {
  const content = generateLessonsIcs(lessons, "Mathiász Nyílt Nap – Saját órarend");
  triggerIcsDownload(content, filename);
}

function triggerIcsDownload(icsContent, filename) {
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Builds a direct Google Calendar template URL for adding a single lesson.
 */
export function buildGoogleCalendarUrl(lesson) {
  const startUtc = formatIcsUtcDate(lesson.startTime);
  const endUtc = formatIcsUtcDate(lesson.endTime);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: lesson.subject || "Nyílt óra",
    dates: `${startUtc}/${endUtc}`,
    details: formatLessonDescription(lesson),
    location: formatLessonLocation(lesson.room),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
