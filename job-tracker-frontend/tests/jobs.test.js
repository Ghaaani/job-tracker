import test from "node:test";
import assert from "node:assert/strict";
import { boardStatuses, displayDate, localDate, normalizeJob } from "../src/jobs.js";

test("API casing and whitespace map to the same board stages", () => {
  const card = { id: 4, status: " applied " };
  assert.deepEqual(normalizeJob(card), { id: 4, status: "Applied" });
  assert.equal(card.status, " applied ");
  assert.equal(normalizeJob({ status: "INTERVIEW" }).status, "Interview");
});

test("standard columns stay available alongside custom stages", () => {
  const cards = ["offer", "Follow up", "Follow up", "rejected"].map(status => normalizeJob({ status }));
  assert.deepEqual(boardStatuses(cards), ["Applied", "Interview", "Offer", "Rejected", "Follow up"]);
  assert.equal(boardStatuses([]).length, 4);
});

test("creation sends the local day just before and after midnight", () => {
  assert.equal(localDate(new Date(2026, 0, 3, 23, 59)), "2026-01-03");
  assert.equal(localDate(new Date(2026, 0, 4, 0, 1)), "2026-01-04");
});

test("the database day stays the same when formatted", () => {
  assert.equal(displayDate("2024-02-29"), new Date(2024, 1, 29).toLocaleDateString());
  assert.equal(displayDate(null), "Unknown");
});
