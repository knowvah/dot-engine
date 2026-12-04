# Reach counters (scratch only, never committed)

Planning built `$TMPDIR/p302/inst.mjs` from a tree carrying these three
insertions, then restored `src/` with `git checkout -- src`. Build with
`npx esbuild src/index.ts --bundle --format=esm --outfile=<scratch>.mjs`, not
`npm run build:js`, so `dist/` is untouched.

1. `src/pathplan/route.ts`, `reallyRoute`, on the line after
   `const maxi = RouteHelper.findMaxDev(inps, tnas, ends);`:

   ```ts
   if (maxi < 0) { const g = globalThis as any; g.__p302 = (g.__p302 ?? 0) + 1; }
   ```

   On the head, put it immediately before T1's `if (maxi < 0) return false;`.

2. `src/layout/neato/splines.ts`, `SplineHelper.tryRouteSpline`, first line
   inside `} catch {`:

   ```ts
   { const g = globalThis as any; g.__p302c = (g.__p302c ?? 0) + 1; }
   ```

3. `src/layout/neato/multispline.ts`, `routeMember`, the same line inside its
   `} catch {`.

Run it with `reach-pool.mjs <bundle> <ids.json> <corpus-root> <outdir> 4 20000
dot neato fdp sfdp circo twopi`. `reach-one.mjs` must sit in `<outdir>`.
`ids.json` (kept beside this file) is the manifest's applicable rows
(`{id, path}`) whose `native-timings.json` time is at most 3000 ms. Renders
that time out at 20 s are re-run alone with `180000` (planning's re-run). Each row is
`{id, engine, hit, caught, threw, ms}`. `hit` counts `maxi < 0`, `caught`
counts neato catches, and `threw` is a render throw, `TIMEOUT` (20 s) or an
exit code.

Caveat: these counters prove reach only on a tree that carries them. A row of
zeros from an uninstrumented bundle looks the same. Check that `2746`/`dot`
gives `hit >= 1` before trusting the rest.
