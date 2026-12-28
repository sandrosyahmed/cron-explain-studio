import test from "node:test";
import assert from "node:assert/strict";
import { explainCron, getNextRuns, parseCron } from "../src/cron.mjs";

test("parseCron validates 5-field expressions and rejects out-of-range values", () => {
  const parsed = parseCron("*/15 9-17 * * 1-5");
  assert.deepEqual([...parsed.fields.minute], [0, 15, 30, 45]);
  assert.equal(parsed.fields.dayOfWeek.has(1), true);
  assert.equal(parsed.fields.dayOfWeek.has(0), false);

  assert.throws(() => parseCron("61 * * * *"), /out of range/);
  assert.throws(() => parseCron("* * *"), /Expected 5 cron fields/);
});

test("explainCron produces readable English summary", () => {
  const text = explainCron("0 9 * * 1-5");
  assert.ok(text.includes("At minute 0"));
  assert.ok(text.includes("Mon-Fri"));
});

test("getNextRuns computes exact upcoming UTC timestamps", () => {
  const base = new Date("2026-01-01T00:00:00.000Z");
  const runs = getNextRuns("*/30 * * * *", 3, base);
  assert.equal(runs.length, 3);
  assert.equal(runs[0].toISOString(), "2026-01-01T00:30:00.000Z");
  assert.equal(runs[1].toISOString(), "2026-01-01T01:00:00.000Z");
  assert.equal(runs[2].toISOString(), "2026-01-01T01:30:00.000Z");
});
