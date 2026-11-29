// Deterministic two-phase solver. For each cube, search all 24 orientations with a fixed
// node budget and keep the shortest solution (translated back to the original orientation).
// Work is counted in search nodes, never in clock time, so two runs answer identically.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { perms, rotateFacelets } from './rot2.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES = 2_000_000; // per orientation
const F = [...'URFDLB'];
const N = { U:[0,1,0], R:[1,0,0], F:[0,0,1], D:[0,-1,0], L:[-1,0,0], B:[0,0,-1] };
const rv = (M,x) => [M[0][0]*x[0]+M[0][1]*x[1]+M[0][2]*x[2], M[1][0]*x[0]+M[1][1]*x[1]+M[1][2]*x[2], M[2][0]*x[0]+M[2][1]*x[1]+M[2][2]*x[2]];
const findF = (M,n) => F.findIndex(f => { const u=rv(M,N[f]); return u[0]===n[0]&&u[1]===n[1]&&u[2]===n[2]; });
const invMove = (m,M) => findF(M,N[F[(m/3)|0]])*3 + (m%3);

initTables();
for (const id of readdirSync(I).sort()) {
  const s = readFileSync(join(I,id,'cube.txt'),'utf8').trim();
  let best = null;
  for (const M of perms) {
    const cube = Cube.fromFacelets(rotateFacelets(s,M));
    if (cube === null) continue;
    const { moves } = solve(cube,{maxLength:20,nodes:NODES});
    if (moves === null) continue;
    const orig = moves.map(m=>invMove(m,M));
    if (best === null || orig.length < best.length) best = orig;
  }
  if (best === null) { // deterministic fallback: an unbounded first solution
    const { moves } = solve(Cube.fromFacelets(s),{maxLength:22,first:true});
    if (moves === null) throw new Error(`${id}: no solution within 22 moves`);
    best = moves;
  }
  const c = Cube.fromFacelets(s); c.apply(best);
  if (!c.isSolved()) throw new Error(`${id}: internal error, solution does not solve`);
  mkdirSync(join(O,id),{recursive:true});
  writeFileSync(join(O,id,'solution.txt'),best.map(moveName).join(' ')+'\n');
}
