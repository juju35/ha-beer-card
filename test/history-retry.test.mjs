import assert from "node:assert/strict";
import { test } from "node:test";
import { ensureHistory, historyOf } from "../src/beer/history.js";

test("a failed refresh preserves the time axis and retries on the next minute", async () => {
  const id = "sensor.gravity";
  const ok = { callWS: async () => ({ [id]: [{ lu: 1, s: "1.02" }] }) };
  await ensureHistory(ok, [id], 1000);
  await ensureHistory({ callWS: async () => { throw new Error("offline"); } }, [id], 601000);
  assert.equal(historyOf(id).at, 1000);
  assert.deepEqual(historyOf(id).rows, [[1000, "1.02"]]);
  await ensureHistory(ok, [id], 661000);
  assert.equal(historyOf(id).at, 661000);
});
