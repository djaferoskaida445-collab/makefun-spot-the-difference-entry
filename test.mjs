// Node checks for the game logic: determinism, per-level difference
// counts, separation, scenes genuinely differing, hit testing, scoring.
import assert from 'node:assert';
import { LEVELS, generateLevel, hitDifference, findScore, remainingCount } from './game/src/logic.js';

for (let i = 0; i < LEVELS.length; i++) {
  const a = generateLevel(i, 0);
  const b = generateLevel(i, 0);
  assert.deepEqual(a.differences, b.differences, `level ${i + 1} deterministic`);
  assert.equal(a.differences.length, LEVELS[i].differences, `level ${i + 1} count`);
  for (const d of a.differences) {
    for (const e of a.differences) {
      if (d !== e) assert.ok(Math.hypot(d.x - e.x, d.y - e.y) >= 0.12, 'separation');
    }
    const orig = a.original.find((e) => e.id === d.elementId);
    const changed = a.changed.find((e) => e.id === d.elementId);
    assert.notDeepEqual(
      { x: orig.x, y: orig.y, s: orig.s, color: orig.color, v: orig.variant, r: !!orig.removed },
      { x: changed.x, y: changed.y, s: changed.s, color: changed.color, v: changed.variant, r: !!changed.removed },
      `level ${i + 1} difference ${d.id} really changes the picture`);
    assert.equal(hitDifference(a.differences, d.x, d.y)?.id, d.id, 'hit test finds it');
  }
  assert.equal(remainingCount(a.differences), LEVELS[i].differences);
  a.differences[0].found = true;
  assert.equal(remainingCount(a.differences), LEVELS[i].differences - 1);
  assert.equal(hitDifference(a.differences, a.differences[0].x, a.differences[0].y), null,
    'found differences no longer hit');
  console.log(`Level ${i + 1} (${LEVELS[i].name}): ${a.differences.length} differences, ` +
    `${LEVELS[i].seconds}s, ${LEVELS[i].hearts} hearts, changes: ` +
    a.differences.map((d) => `${d.kind}:${d.mutation}`).join(', '));
}
assert.equal(findScore(0, 94), 145);
assert.ok(findScore(4, 52) > findScore(0, 52), 'later levels score more');
console.log('All logic tests passed.');
