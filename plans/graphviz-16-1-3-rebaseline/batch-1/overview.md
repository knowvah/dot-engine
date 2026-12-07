# Batch 1 — ADR, carried patch, oracle defaults, pending inputs, failure sites, preflight

Sequential. T1 records the decision; T2 replaces the carried patch; T3+T4 flip the defaults the walks read and
set the 7 new inputs aside (**one commit**: `corpus-manifest.test.ts` is red between them, as in #297); T5
regenerates the failure-site inventory; T6 builds the carried 16.1.3 oracle and the plugin dirs, proves the port
unchanged and copies the old registries. Nothing in batch 2 starts before T6's journal row.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | [ADR-0006](T1-adr-0006.md) | orchestrator | `docs/adr/0006-graphviz-16.1.3-oracle.md` | — | [ ] |
| T2 | [Carried patch](T2-carried-patch.md) | orchestrator | `test/corpus/oracle-patches/{0001-*.patch,manifest.json,README.md}`, `test/corpus/oracle-patches.test.ts` (header comment only) | T1 | [ ] |
| T3 | [Oracle defaults](T3-oracle-defaults.md) | typescript-pro | `test/corpus/{oracle-paths.mjs,build-carried-oracle.sh,gen-headless-gvbindir.sh,gvbindir-defaults.test.ts,oracle-env.test.ts,carried-selfcheck.ts}` | T1 | [ ] |
| T4 | [Pending inputs](T4-pending-inputs.md) (same agent and commit as T3) | typescript-pro | `test/corpus/{enumerate.ts,corpus-manifest.json,corpus-manifest.test.ts}` | T1 | [ ] |
| T5 | [Failure sites](T5-failure-sites.md) | typescript-pro | `test/corpus/{failure-sites.json,failure-sites.test.ts}` | T3 | [ ] |
| T6 | [Preflight](T6-preflight.md) | orchestrator | `$BASE` and the carried build only (no commit) | T2, T5 | [ ] |
