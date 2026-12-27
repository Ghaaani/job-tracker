import test from "node:test";
import assert from "node:assert/strict";
import { describeError } from "../src/errors.js";

test("a stopped server is not reported as a wrong password", () => {
  assert.match(describeError({ message: "Network Error" }).message, /can't be reached/);
});

test("rejected input names each field once", () => {
  const { fields } = describeError({
    response: { status: 422, data: { errors: { email: ["Already taken.", "Too long."], name: "Required." } } },
  });
  assert.deepEqual(fields, { email: "Already taken.", name: "Required." });
});

test("too many attempts says how long to wait", () => {
  assert.match(describeError({ response: { status: 429, headers: { "retry-after": "42" } } }).message, /42 seconds/);
  assert.match(describeError({ response: { status: 429, headers: {} } }).message, /in a minute/);
});

test("a server fault uses the caller's own sentence", () => {
  assert.equal(describeError({ response: { status: 500 } }, "Not saved.").message, "Not saved.");
});
