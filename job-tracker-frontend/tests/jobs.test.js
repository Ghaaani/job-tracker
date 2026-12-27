import test from "node:test";
import assert from "node:assert/strict";
import {
  boardStatuses,
  completeLink,
  countByStatus,
  displayDate,
  emptyForm,
  formErrors,
  formFrom,
  isWebLink,
  localDate,
  normalizeJob,
  stageKey,
  visibleJobs,
} from "../src/jobs.js";

test("API casing and whitespace map to the same board stages", () => {
  const card = { id: 4, status: " applied " };
  assert.deepEqual(normalizeJob(card), { id: 4, status: "Applied" });
  assert.equal(card.status, " applied ");
  assert.equal(normalizeJob({ status: "INTERVIEW" }).status, "Interview");
});

test("standard columns stay available alongside custom stages", () => {
  const cards = ["offer", "Follow up", "Follow up", "rejected"].map((status) => normalizeJob({ status }));
  assert.deepEqual(boardStatuses(cards), ["Applied", "Interview", "Offer", "Rejected", "Follow up"]);
  assert.equal(boardStatuses([]).length, 4);
  assert.deepEqual(countByStatus(cards).map(({ value }) => value), [0, 0, 1, 1, 2]);
  assert.equal(stageKey("Offer"), "Offer");
  assert.equal(stageKey("Follow up"), "custom");
});

test("creation sends the local day just before and after midnight", () => {
  assert.equal(localDate(new Date(2026, 0, 3, 23, 59)), "2026-01-03");
  assert.equal(localDate(new Date(2026, 0, 4, 0, 1)), "2026-01-04");
});

test("the database day stays the same when formatted", () => {
  assert.equal(displayDate("2024-02-29", "en-US"), "Feb 29, 2024");
  assert.equal(displayDate("2024-02-29 23:59:59", "en-US"), "Feb 29, 2024");
  assert.equal(displayDate(null), "Unknown");
  assert.equal(displayDate("not a date"), "Unknown");
});

const jobs = [
  { id: 1, company_name: "Oak Studio", position: "React developer", status: "Interview", created_at: "2026-01-01T10:00:00Z" },
  { id: 2, company_name: "atlas", position: "Laravel developer", status: "Applied", created_at: "2026-01-02T10:00:00Z" },
  { id: 3, company_name: "Zinc", position: "Designer", status: "Applied", created_at: "2026-01-02T10:00:00Z" },
];
const ids = (options) => visibleJobs(jobs, options).map(({ id }) => id);

test("search, stage and sort work together", () => {
  assert.deepEqual(ids(), [3, 2, 1]);
  assert.deepEqual(ids({ sort: "oldest" }), [1, 2, 3]);
  assert.deepEqual(ids({ sort: "az" }), [2, 1, 3]);
  assert.deepEqual(ids({ sort: "za" }), [3, 1, 2]);
  assert.deepEqual(ids({ search: "  DEVELOPER " }), [2, 1]);
  assert.deepEqual(ids({ search: "developer", status: "Applied" }), [2]);
  assert.deepEqual(ids({ search: "nothing" }), []);
  assert.deepEqual(jobs.map(({ id }) => id), [1, 2, 3]);
});

test("only web addresses become links", () => {
  assert.equal(isWebLink("https://example.org/jobs/4"), true);
  assert.equal(isWebLink("javascript:alert(1)"), false);
  assert.equal(isWebLink(null), false);
  assert.equal(completeLink(" example.org/jobs/4 "), "https://example.org/jobs/4");
  assert.equal(completeLink("https://example.org"), "https://example.org");
  assert.equal(completeLink("ask Sam"), "ask Sam");
});

test("the form explains what is missing before anything is sent", () => {
  assert.deepEqual(Object.keys(formErrors(emptyForm())), ["company_name", "position"]);
  const filled = { ...emptyForm(), company_name: "Oak", position: "Developer" };
  assert.deepEqual(formErrors(filled), {});
  assert.deepEqual(Object.keys(formErrors({ ...filled, date_applied: "", application_link: "ftp://x" })), [
    "date_applied",
    "application_link",
  ]);
});

test("editing starts from the saved values, with empty text for missing ones", () => {
  const form = formFrom({ ...jobs[0], date_applied: "2026-05-29 10:52:05", notes: null, application_link: null });
  assert.equal(form.date_applied, "2026-05-29");
  assert.equal(form.notes, "");
  assert.equal(form.application_link, "");
});
