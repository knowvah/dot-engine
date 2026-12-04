# Decisions: issue #299 (render skip, docs only)

## Auto-confirmed (unattended)

The maintainer ruled on #299 (issue comments): **not ported; the port keeps
libgvc's behaviour.** Scheduled scope: (1) a `docs/known-divergences.md` entry;
(2) check that #297 classified these rows as native oracle errors. No `src/`
change. The decisions below only shape how those two steps are done.

### AD-1. Where the docs entry lives: rewrite the existing section in place

- **Chosen:** keep `## 16.1.2 render skip … {#render-skip-16-1-2}` (anchor
  unchanged; linked from the doc's engine-count note, A4's banner, the "16.1.2
  ports" section and `known-divergences-examples.test.ts`). Retitle it
  "(not ported, #299)", replace the "waits on a maintainer ruling" paragraph
  with the ruling, the C mechanism and the probe table, and add one bullet to
  "Intentionally not ported (non-goals)" that links to it. Update the "16.1.2
  ports" section so it no longer calls the render skip open work.
- **Rejected: a new accepted delta (A15).** Accepted deltas are rows with a
  native document the port deliberately differs from, backed by an
  accepted-divergence registry entry. These rows have no native document, and
  the issue and ADR-0004 AD-2/AD-3 say nothing goes into an accepted registry.
- **Rejected: a non-goals bullet only, deleting the section.** The section holds
  the id roster other prose and tests link to; deleting it orphans the anchor.
- **Precedent:** the "Multi-graph input" non-goal and A12 (`<stdin>: ` prefix)
  both document a CLI-vs-library difference the same way.

### AD-2. How step 2 (the classification check) is recorded: a binding test

- **Chosen:** add a `describe` to `test/corpus/known-divergences-examples.test.ts`
  (the file that already binds this doc's prose to `parity.json` verdicts) that
  pins: the 34 survey ids are `oracle-error`; the 7 admitted ids are
  `oracle-error` or absent, and `applicable` in the manifest; the 5 engine ids
  are oracle errors on their engine; no accepted registry keys on any of them
  for dot (or for their engine); every id appears in the section. The test
  survives the maintainer's pre-merge full survey (which turns the 7 absent
  ids into `oracle-error`) and fails if a future re-baseline reclassifies a row.
- **Rejected: a one-off script whose output goes only in the journal.** It
  proves the state today and nothing after the next survey. Evidence that the
  state holds today: [harness/planning.md](harness/planning.md#297-classification-check-ruling-step-2-on-the-committed-registries).

### AD-3. ADR-0004 point 5 gets an Outcome line

Point 4 already carries "Outcome (#298, 2026-12-02): …". Point 5 still says
"waits on a maintainer ruling". Add "Outcome (#299, <date>): not ported; …" in
the same form. The decision text above it stays (ADRs are records).

### AD-4. No `src/` change, no registry change

The ruling. Registries, dashboards and `PARITY-*.md` stay as committed; the
maintainer's pre-merge survey adds the 7 admitted ids. Comments in
`src/**/*.test.ts` that cite "#299's ruling" are already accurate; leave them.

### AD-5. Locale pages are out of scope

`docs-site/<locale>/divergences.md` translate `docs/known-divergences.md` and
are already stale (#311). The English site page is an `@include`, so it
follows. Comment on #311 that the #299 entry adds to what the locales must pick
up; edit no locale page.

## File table

| File | Action | What changes |
|---|---|---|
| `test/corpus/known-divergences-examples.test.ts` | Modify | render-skip roster ↔ registries ↔ section (T1); heading/ruling assertion (T2) |
| `docs/known-divergences.md` | Modify | render-skip section, "16.1.2 ports" intro/table, non-goals bullet (T2) |
| `docs/adr/0004-graphviz-16.1.2-oracle.md` | Modify | point 5 Outcome line (T2) |
| `plans/decision-journal.md` | Modify | one row (T3) |
| `.agent-notes/issue-299.md` | Create | the gvedit caller; the "sole caller" wording (T3) |
| `plans/issue-299-render-skip-docs/decision-journal.md` | Modify | mission journal |

## Operational readiness

- **Data model / API / services:** none. No public API, output or format
  changes; the library already behaves as documented.
- **Rollback:** Reversible (revert the commit).
- **Observability, scalability, on-call:** N/A (docs and one test).
- **Backwards compatibility:** unchanged; the doc describes current behaviour.
