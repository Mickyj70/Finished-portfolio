/**
 * Automatic seasonal theme resolver:
 *   - Dec 1 – Dec 27  -> "christmas"
 *   - Dec 28 – Jan 7  -> "newyear"
 *   - Jan 8 – Nov 30  -> "default"
 *
 * Preview any season via URL query param: ?season=newyear | christmas | default
 */
export function getActiveSeason(now = new Date()) {
  if (typeof window !== "undefined") {
    const param = new URLSearchParams(window.location.search)
      .get("season")
      ?.toLowerCase();
    if (param === "christmas" || param === "newyear" || param === "default") {
      return param;
    }
  }

  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();

  if (month === 11 && day >= 1 && day <= 27) return "christmas";
  if ((month === 11 && day >= 28) || (month === 0 && day <= 7)) return "newyear";
  return "default";
}

/**
 * Returns the upcoming/current celebratory New Year (e.g. 2027 on Dec 28–31, 2026
 * and 2027 on Jan 1–7, 2027).
 */
export function getTargetNewYear(now = new Date()) {
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
}
