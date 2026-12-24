<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: record the ruling

## Task

See [AD-4](../decisions.md#ad-4-adr-0005) and
[AD-5](../decisions.md#ad-5-user-docs).

1. `docs/adr/0005-byte-faithful-input.md`
   - Add **decision 8** after decision 7: chkNum's warning names `yytext`, which
     ends in one byte, for every input (issue #415, ruled 2026-12-18, option
     A). For string input the byte is the first of the character's UTF-8 form,
     written as its escape. ~~It is the only place string input makes an escape,~~
     (superseded 2026-12-22: the `String starting:` excerpt makes one too)
     and the escape is in a message, never in the graph or a render output.
   - Decision 2: after "Only `parse(Uint8Array)` creates escapes", a dated
     pointer to decision 8.
   - Residual cases, "Messages": replace the last sentence (the whole
     character, #342) with what the port does now.
   - Consequences: the bullet that starts "A string the library returns for
     byte input" gets this message added. The first bullet's "A caller that has
     a well-formed string sees no change" gets the same pointer.
   - Do not change the Status paragraph.
2. `README.md`, "Byte input": the paragraph that starts "A well-formed string is
   read as before" gets one or two sentences: a warning about a number that runs
   into a name (`2é`) names the character's first byte, as graphviz does, so
   that message can hold an escape; write it with `encodeBytes`.
3. `docs-site/guide/api.md`, `agseterrf`: the same, next to "Joining the pieces
   gives the text native `dot` prints on stderr". Prose only, no fence.

## Write-set

`docs/adr/0005-byte-faithful-input.md`, `README.md`, `docs-site/guide/api.md`.

## Read-set

The sections named above; [decisions.md](../decisions.md).

## Acceptance criteria

- Given the three files, when read after T1, then no sentence says that string
  input never gives a string with an escape.
- Given `git diff`, then no locale page and no code fence changed.
- Given `npx vitest run test/docs`, then exit 0.

**Quality bar:** gates 1 and 2, and `npx vitest run test/docs`.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.

Commit: `docs(adr): record the #415 ruling in adr-0005`
