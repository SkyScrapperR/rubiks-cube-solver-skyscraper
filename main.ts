// Deterministic Rubik's Cube solver: min2phase (Kociemba) at fixed probe budgets.
// Searches increasing maxDepth, keeps the shortest verified solution. Deterministic:
// work is bounded by a fixed probe count, never by clock time.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { Cube, parseMoves, moveName } from './cube.mjs';

const require = createRequire(import.meta.url);
const mp = require('./min2phase.js');

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const PROBES = 100_000;
const DEPTHS = [17, 18, 19, 20];

mp.initFull();

for (const id of readdirSync(I).sort()) {
  const s = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  let best = null;
  for (const depth of DEPTHS) {
    const search = new mp.Search();
    let sol = '';
    try { sol = search.solution(s, depth, PROBES, 0, 0); } catch { sol = ''; }
    if (!sol || /^Error/.test(sol)) continue;
    let moves = null;
    try { moves = parseMoves(sol); } catch { continue; }
    if (moves === null || !moves.length) continue;
    const check = Cube.fromFacelets(s);
    if (check === null) continue;
    check.apply(moves);
    if (!check.isSolved()) continue;
    if (best === null || moves.length < best.length) best = moves;
  }
  if (best === null) throw new Error(`${id}: no verified solution found`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
