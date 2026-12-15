// Screenshot scenes behind ?shot=meadow|village|harbor|starlight.
// Each one starts the real level and finds the first few differences through
// the same findDifference() a click uses, leaving several still unfound and
// the Remaining counter showing how many are left — the frame a player
// mid-level really sees, identical for every run.
export const SHOTS = {
  meadow: { level: 0, find: 2, secondsLeft: 94 },
  village: { level: 1, find: 3, secondsLeft: 81 },
  harbor: { level: 2, find: 3, secondsLeft: 67 },
  starlight: { level: 4, find: 4, secondsLeft: 52 },
};

export function stageShot(name, game) {
  const shot = SHOTS[name];
  if (!shot) return false;
  game.startLevel(shot.level, 0);
  game.secondsLeft = shot.secondsLeft;
  for (let i = 0; i < shot.find; i++) {
    const next = game.differences.find((d) => !d.found);
    if (next) game.findDifference(next, { silent: true });
  }
  game.paused = true; // freeze the clock so the frame is stable
  game.message = `${game.remaining()} differences still to find — keep looking!`;
  return true;
}
