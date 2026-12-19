export const standardStatuses = ["Applied", "Interview", "Offer", "Rejected"];

export function normalizeJob(job) {
  const status = job.status.trim();
  const match = standardStatuses.find((name) => name.toLowerCase() === status.toLowerCase());
  return { ...job, status: match ?? (status || "Unspecified") };
}

// Preserve user-defined stages from other clients, even when they have only one card.
export function boardStatuses(jobs) {
  return [...new Set([...standardStatuses, ...jobs.map((job) => job.status)])];
}

export function localDate(date = new Date()) {
  const pad = (number) => String(number).padStart(2, "0");
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
}

export function displayDate(value) {
  // An application date is a calendar day, independent of the viewer's time zone.
  const day = value?.slice(0, 10);
  if (!day) return "Unknown";
  const date = new Date(day + "T00:00:00Z");
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleDateString(undefined, { timeZone: "UTC" });
}
