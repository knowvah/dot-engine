# issue-330 mission (xdot `parseString` byte count): observations (2026-12-13)

## Observation: a string inside an xdot string sees the bytes the outer count cut
- **Context**: porting `lib/xdot/xdot.c:parseString`, whose count can end inside a UTF-8 character.
- **Finding**: a gradient colour is a counted string that holds counted strings (its stop colours).
  C keeps the first bytes of a cut character in the outer string, so an inner count can use them:
  `c 17 -[0 0 1 1 1 0 1 -ÿ` is one op in libxdot, and the same line with an inner count of 2 is
  NULL. A parser that only drops the partial character loses the first op.
- **Impact**: `XdotParser.parseString` returns `cut`, the number of dropped bytes, and the gradient
  readers take it as `tail`. A new reader of a string that `parseString` returned needs it only if
  it calls `parseString` itself: every other scan stops at those bytes as at the end of the string.
- **Confidence**: High (58 cases and 20000 generated lines against libxdot 16.1.3)

## Observation: a hand-written xdot error loses the later ops without a message
- **Context**: what a user sees when a count is wrong.
- **Finding**: `parseXDotFOn` sets `XDOT_PARSE_ERROR` and nothing in graphviz reads it. The port's
  `parseXDot` (internal) returns it in `flags`, and nothing in the port reads it either.
  `emit.c` warns about `_background` only when no op parsed at all.
- **Impact**: "the triangle is missing" with no warning is native behaviour. Check the byte count
  before looking for a render defect. `getDrawOps` gives fewer ops, also without a message, for a stored
  stream the renderer did not replace (`a [style=invis, _draw_="..."]`).
- **Confidence**: High
