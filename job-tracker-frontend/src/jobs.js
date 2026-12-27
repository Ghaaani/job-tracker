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

export function countByStatus(jobs) {
  return boardStatuses(jobs).map((name) => ({
    name,
    value: jobs.filter((job) => job.status === name).length,
  }));
}

/** The value of the data-stage attribute, which picks the stage colors in index.css. */
export function stageKey(status) {
  return standardStatuses.includes(status) ? status : "custom";
}

// The id settles ties between records created within the same second.
const sorters = {
  newest: (a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id,
  oldest: (a, b) => new Date(a.created_at) - new Date(b.created_at) || a.id - b.id,
  az: (a, b) => a.company_name.localeCompare(b.company_name),
  za: (a, b) => b.company_name.localeCompare(a.company_name),
};

export function visibleJobs(jobs, { search = "", status = "", sort = "newest" } = {}) {
  const words = search.trim().toLowerCase();
  return jobs
    .filter((job) => !status || job.status === status)
    .filter((job) => [job.company_name, job.position].some((text) => text.toLowerCase().includes(words)))
    .sort(sorters[sort] ?? sorters.newest);
}

export function localDate(date = new Date()) {
  const pad = (number) => String(number).padStart(2, "0");
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
}

export function displayDate(value, locale) {
  // An application date is a calendar day, independent of the viewer's time zone.
  const day = value?.slice(0, 10);
  if (!day) return "Unknown";
  const date = new Date(day + "T00:00:00Z");
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" });
}

export function isWebLink(value) {
  return /^https?:\/\/\S+$/i.test(value ?? "");
}

/** People paste "example.com/jobs/4" as often as the full address. */
export function completeLink(value) {
  const link = value.trim();
  return /^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(link) ? `https://${link}` : link;
}

export function emptyForm() {
  return {
    company_name: "",
    position: "",
    status: "Applied",
    date_applied: localDate(),
    notes: "",
    application_link: "",
  };
}

export function formFrom(job) {
  return {
    company_name: job.company_name,
    position: job.position,
    status: job.status,
    date_applied: job.date_applied?.slice(0, 10) ?? "",
    notes: job.notes ?? "",
    application_link: job.application_link ?? "",
  };
}

/** Checks a form before it is sent. The API checks everything again. */
export function formErrors(form) {
  const errors = {};
  if (!form.company_name.trim()) errors.company_name = "Enter the company name.";
  if (!form.position.trim()) errors.position = "Enter the position.";
  if (!form.date_applied) errors.date_applied = "Choose the date you applied.";
  if (form.application_link.trim() && !isWebLink(completeLink(form.application_link))) {
    errors.application_link = "Use a web address, like https://example.com/jobs/4.";
  }
  return errors;
}
