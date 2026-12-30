import assert from "node:assert/strict";
import test from "node:test";
import { activeMinutes, median, pauses } from "./tempo.mjs";

const min = (n) => n * 60e3;

test("Pausen zählen erst ab einer Stunde, auch bei ungeordneten Zeiten", () => {
  assert.deepEqual(pauses([min(200), 0, min(59), min(119)]), [[min(59), min(119)], [min(119), min(200)]]);
});

test("Aktive Zeit zieht nur den Teil der Pause ab, der in die Laufzeit fällt", () => {
  const gaps = [[min(60), min(180)]];
  assert.equal(activeMinutes(min(0), min(200), gaps), 80);
  assert.equal(activeMinutes(min(120), min(200), gaps), 20);
  assert.equal(activeMinutes(min(190), min(200), gaps), 10);
});

test("Median, auch leer und gerade", () => {
  assert.equal(median([]), null);
  assert.equal(median([9, 1, 5]), 5);
  assert.equal(median([4, 1, 2, 3]), 2.5);
});
