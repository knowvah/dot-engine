<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: record the divergence

**Agent:** inline. **Depends on:** T1.
**Commit:** `docs(T2): record the dropped partial character in xdot strings`

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | new A16; the 16.1.3 ports table |
| `docs/adr/0005-byte-faithful-input.md` | one residual bullet |

## Steps

1. **A16**, after A15 and before the `---` that ends the A-series. Use A15's form:

   ```
   ### A16. A partial character at the end of an xdot string is dropped {#a16-partial-character-in-an-xdot-string}
   ```

   - **Affected:** xdot text written by hand or by another tool, in `_background`, in a stored draw
     attribute that `-Tjson` reads back, or in the text `getDrawOps` reads, when a string's byte
     count ends inside a multi-byte character. Graphviz never writes such a count. No corpus
     input is known.
   - **What differs:** the string ends at the last whole character; native keeps the first bytes
     of the next one, which are not valid UTF-8. `T 1 2 0 5 1 -ÿ` has the text `""` and not the byte
     `C3`. A message that names the string follows it: native warns that the style `bold` + `E4` is
     unsupported, and the port reads `bold`. The number of ops and the error flag are the same:
     both stop there and drop the ops after it, without a warning.
   - **Why accepted:** maintainer ruling on #330. Link the issue and name
     `src/xdot/parse-string-bytes.test.ts` as the pin.
2. **16.1.3 ports table** (`{#pending-16-1-3-ports}`), the row for #359, #360, #361 and #365: say that
   `parseString`'s escaped backslashes are ported, with #330. The other three stay as they are.
   Check the section's intro, which calls every row open work.
3. **ADR-0005**, "Residual cases", the bullet on `parseString`: the cut is decided in #330. The partial
   character is dropped and no escape is made; link A16. Leave the ADR's status and everything
   else as they are: the maintainer accepts or amends it.
4. Search `docs/` for other mentions of #330 or #361. The locale pages under `docs-site/` keep their
   text, as in earlier missions.

## Acceptance criteria

- Given the docs, when `npx vitest run test/corpus test/docs` runs, then it exits 0.
- Given A16, when read, then it names the ruling, the three places such text comes from, and the
  changed warning.
- Given the ports table, when read, then #361's parse is ported and #359, #360 and #365 are open.

## Observability

N/A.

## Rollback

Reversible: revert the commit.

## Quality bar

Gate 4 green. No `parity*.json` or `PARITY*.md` edit.
