# T4: the harness reads bytes and writes `encodeBytes`

## Context

[AD-7](../decisions.md#ad-7). Every corpus worker decodes its input as
strict UTF-8, else Latin-1 (`decodeDotInput`), and writes a JS string to
stdout as UTF-8. Under that harness T3's port is invisible. Valid-UTF-8 rows
see the same string as before; only the 14 reach ids change.

## Task

1. `test/corpus/render-one.ts`, `-dot`, `-xdot`, `-plain`, `-json`, `-map`:
   `parse(readFileSync(path))` with the `Uint8Array`, and write
   `encodeBytes(output)` (a `Buffer`/`Uint8Array` write, not a string).
   `render-one.ts` uses `renderSvg(string)` today: switch it to
   `render(parse(bytes), 'svg', { engine })` only if that gives the same svg
   for a valid-UTF-8 input (check on three corpus ids); otherwise keep
   `renderSvg` for valid UTF-8 and use `render(parse(bytes), …)` for the
   rest. Remove the now-dead `decodeDotInput` copies.
2. Each walker that spawns these workers (`*-walk.ts`, `survey.ts`): decode
   the port's stdout with the same function it uses for the oracle's stdout.
   Change only the decode line; journal each walker touched.
3. `test/tools/bd-job.ts` (bundle-only, erasable syntax): try
   `DE.parse(bytes)`; on a `TypeError` with `code === 'ERR_INVALID_ARG_TYPE'`
   fall back to today's decoded string (base bundles). For svg on byte input
   use `DE.render(DE.parse(bytes), 'svg', { engine })`. Write the output with
   `DE.encodeBytes` when the bundle has it, else as today. Keep the
   `--stderr--` framing; check `bytediff.ts` decodes child stdout the same way
   for both bundles.
4. Check `1472`: `-Tdot` and `-Txdot` through the workers against the carried
   oracle with `cmp`. Journal the result, and the stderr lines from both.

## Write-set

The six `test/corpus/render-one*.ts`, `test/tools/bd-job.ts`, the walkers'
port-stdout decode lines (`test/corpus/*-walk.ts`, `test/corpus/survey.ts`),
`test/tools/bytediff.ts` only if step 3 needs it.

## Read-set

`test/corpus/render-one-dot.ts`, `test/corpus/dot-walk.ts:150-230`,
`test/tools/bd-job.ts`, `test/tools/bytediff.ts`,
`.agent-notes/1472-oracle-invalid-xml.md`.

## Interface contracts

Input: T2 `parse(Uint8Array)`, root `encodeBytes`; T3's port.

## Observability

N/A.

## Rollback

Reversible.

## Acceptance criteria

- Given a valid-UTF-8 corpus id (three: one dot, one neato, one with
  non-ASCII labels), when rendered by each changed worker, then stdout bytes
  equal the base worker's.
- Given `1472`, `-Kdot -Tdot` and `-Txdot`, then stdout is byte-equal to the
  carried oracle's (README done-when) or each remaining byte is diagnosed.
- Given bd-job with a base bundle, then it runs and renders as before.
- Given gates 1-4, then green.
