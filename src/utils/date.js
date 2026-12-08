const LOCALE = "pt-BR";

/**
 * @example formatLongDate(new Date(2026, 11, 7)) // "07 de dezembro de 2026"
 * @param {Date} date
 * @returns {string}
 */
export function formatLongDate(date) {
  return date.toLocaleDateString(LOCALE, { day: "2-digit", month: "long", year: "numeric" });
}

/**
 * Data e hora no fuso local, em ISO 8601 com o deslocamento (toISOString converteria para UTC).
 * @example toLocalIsoString(new Date(2026, 11, 7, 21, 5, 9)) // "2026-12-07T21:05:09-03:00" (em Brasília)
 * @param {Date} date
 * @returns {string}
 */
export function toLocalIsoString(date) {
  const pad = (value) => String(Math.abs(value)).padStart(2, "0");
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(Math.trunc(offsetMinutes / 60))}:${pad(offsetMinutes % 60)}`
  );
}
