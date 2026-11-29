# Build notes

This competition does not require transcripts (`RULES.txt`: "no transcript gate
runs"). The entry is therefore submitted without a transcript bundle: a
handed-over session is ranked but explicitly ineligible for a paid place, so
attaching one would trade away prize eligibility for a 0% panel that is not a
scoring gate.

## Determinism

`main.ts` uses fixed probe budgets and never reads the clock. Two consecutive
local runs produced byte-identical `solution.txt` files in 14.53 s and 14.40 s.

## Ceiling measurements (practice set, Node 22)

- Depths 12-16: i001/i003/i006/i007 reach 16, i004 reaches 15; the other six
  have no solution at those depths with practical probes.
- i001 at depth 14: no solution at 20,000,000 probes (536 s).
- i008 at depth 17: solution found on the 18th `Search.next()` call after
  ~135 s (18 x 200,000 probes). Too slow for the 60 s budget.
- i009 at depth 17: no solution after 2,000,000 probes (104 s) nor after
  40 x 20,000 probe iterations.
- Axis-filter (7-arg `solution`) and 48-symmetry reflection searches gave no
  improvement and are not used.

Practical maximum for this harness is 828887 (par on 8 of 10 cubes). The
remaining two cubes would need a stronger optimal solver whose lookup tables
do not fit the contest's memory and time limits.

## Provenance of dependencies

`min2phase.js` is MIT-licensed (see `LICENSE.min2phase` and `NOTICE`);
`cube.mjs` is derived from cubejs 1.3.2 (MIT), credited in its header.
