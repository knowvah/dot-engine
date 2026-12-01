# issue-201 mission — observations (2026-11-26)

## Observation: native svg's spelling of a non-finite coordinate
- **Context**: reading native osage `1221` svg (carried 16.1.2) for the svg comparator tests.
- **Finding**: `gvprintdouble` (`lib/gvc/gvdevice.c`) prints `%.02f`, so a cluster whose bb is
  `inf,inf,nan,nan` is written `points="inf,-inf inf,nan nan,nan nan,-inf inf,-inf"`: y is
  negated, so `+inf` reads `-inf`, and a negated NaN still reads `nan` on macOS. Path data would
  put the token right after the command letter (`Mnan,infC...`, `svg_bzptarray`), with no word
  boundary before it. The port prints the same lowercase tokens in svg, xdot and json.
- **Impact**: a number reader for svg must not guard `inf`/`nan` with `\b`.
  `test/golden/compare-numeric.ts` guards with lowercase letters only; use it instead of a new
  regex.
- **Confidence**: High

## Observation: `Number("inf")` and `Number("nan")` are both NaN
- **Context**: probing the map, plain and dot comparators for #201's blind spot (filed as #325).
- **Finding**: `compare-plain.ts` reads fields with `Number(tok)`, so C's `inf` and `nan` both
  become NaN, and `Math.abs(port - native) > tolerance` is false for every pairing: `nan` against
  `0.5`, `inf` against `-inf` and `inf` against `0.5` all give 0 diffs. `compare-map.ts` drops the
  tokens (`nan,nan,5,5` against `inf,inf,5,5` passes). `compare-dot.ts` is safe: `numericFields`
  rejects a non-decimal token, and the attribute falls to the exact string comparison.
- **Impact**: a conformant plain row does not prove a non-finite coordinate matches native until
  #325 lands. `parseFloat("Infinity")` is `Infinity`, but neither `parseFloat` nor `Number` reads
  C's `inf`; read C tokens with `tokenValue`.
- **Confidence**: High

## Observation: scanning the oracle cache for non-finite tokens has two traps
- **Context**: choosing gate 6's ids on the 16.1.2 caches.
- **Finding**: (1) the 16.1.2 osage xdot cache signature (`xdot-oracle/osage/c102b1785fc6`) has
  no `1332` entry, though native renders it (118074 bytes, five `bb="inf,inf,nan,nan"`
  clusters); the earlier signatures have it. (2) `tree-share-examples-world` matches a naive
  `\b(inf|nan)\b`-style scan under every engine on a hostname, `HOST=" (ns1.nan2.fr.uu.net)"`,
  not on a coordinate. (3) `oracle/<sig>` (the svg cache) is dot-only, so it says nothing about
  non-finite svg output of the other engines.
- **Impact**: the rows with a non-finite native coordinate are still osage `1221`, `1332`,
  `2721` and sfdp `2556`; take that list from here or from a native render, not from one cache
  signature.
- **Confidence**: High (the list); Medium on why `1332` is missing from the cache (not
  investigated)

## Observation: sfdp `2556`'s diff count does not depend on the non-finite rule
- **Context**: the brief expected the stricter comparators to change `2556`'s count.
- **Finding**: svg 9, xdot 6, json 6 diffs with the base comparators and with the head ones.
  Both sides print `pos="nan,nan"` for every node; the diffs are finite: native's NaN→int
  garbage (`-4294967294`, `bb` `-4.295e9`) against the port's 0.
- **Impact**: `PARITY-sfdp.md`'s `2556` row and the A6 acceptance need no update for #201.
- **Confidence**: High
