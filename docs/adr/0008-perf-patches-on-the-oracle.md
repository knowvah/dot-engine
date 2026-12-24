<!-- SPDX-License-Identifier: EPL-2.0 -->

# ADR-0008: Carry performance patches on the oracle

## Status

Accepted 2026-12-15 by the maintainer. Extends ADR-0003: the
carried build stays the oracle, the filed-MR gate stays, and the ban-policy
rule is unchanged. It adds a second kind of carried patch and a `declined`
state. ADR-0006 stays the one that names the oracle version.

Amended 2026-12-16 by the maintainer: there is one fork, and it exists only to
send work upstream (decision 3). The plan assumes every filed MR merges. A
declined patch is reworked as a new MR or dropped, never kept; which of the
two is decided case by case when it happens (decision 5). The pace of upstream
review is watched (decision 8).

The ADR-0003 exception for the two `reorder` speed changes (#375) stands as
it is. They were admitted before this ADR, without a filed upstream MR for the
second, and change no layout.

## Context

The maintainer works on the speed of graphviz in the fork
`gitlab.com/knowvah/graphviz` (checkout `~/git/sseely/graphviz`), and wants the
port to keep pace both with upstream and with that work. Upstream is slow to
accept speed changes, and several of them do not keep the output:

- Some change what mincross finds. Crossings that 16.1.3 leaves are fixed,
  and the drawings are better.
- Some call the random number generator a different number of times. The
  drawings are neither better nor worse, but every layout that draws from the
  generator after that point moves.

ADR-0003 covers only fixes for bugs. It has no place for a change that alters
output for speed, and CLAUDE.md forbids optimizing the port's algorithms. So
today such a change can be neither the target of the port nor measured
against it.

The maintainer wants one build as the target, the "north star", and a way to
keep sending the work upstream. Keeping a separate speed fork, or long-lived
speed branches beside the MRs, would make the project look like a poor member
of the graphviz community, so the work goes through upstream review only.

## Decision

1. **The oracle is the pin plus the whole carried stack, fixes and speed
   patches together.** It is built as now by
   `test/corpus/build-carried-oracle.sh`, on macOS only, and its locations
   stay in `test/corpus/oracle-paths.mjs`. The port conforms to it. Once a
   speed patch is carried, the port ports it, including the order and number
   of its calls to the random number generator. `test/corpus/bench.mjs`
   already times the port against `ORACLE_DOT_BIN`, so the benchmark measures
   the port against the fastest C, with no separate target.
2. **A speed patch enters the stack only once its upstream MR is filed.** This
   is the ADR-0003 gate, unchanged, and the maintainer files every MR. The
   gate needs the MR filed, not merged, so upstream's pace does not hold the
   port back. Until the MR is filed, the speed change lives only in the fork,
   and the port keeps the C behaviour.
3. **One fork, used only to send work upstream.** `gitlab.com/knowvah/graphviz`
   is the only fork. There is no second fork and no long-lived speed branch.
   Each speed change is a topic branch cut from upstream `main`; that branch is
   the MR, and it runs upstream's full CI. Prototypes stay local, and only a
   branch that is, or is about to become, an upstream MR is pushed. The
   carried patch is exported from it onto the pin by the existing recipes in
   `test/corpus/oracle-patches/README.md`. A speed change has no second copy
   to keep in step. The fork is worked by the maintainer: dot-engine sessions
   do not create, move or push its branches (fork rule of 2026-12-02).
4. **The manifest records what a patch is and what it does to output.**
   `test/corpus/oracle-patches/manifest.json` gains two fields on every entry:
   - `kind`: `fix` (ADR-0003) or `perf` (this ADR);
   - `outputEffect`: `none` (the same bytes on the corpus), `output` (a
     deterministic change, such as fewer crossings) or `rng` (the random
     sequence moves).

   `test/corpus/oracle-patches.test.ts` checks both. The existing six entries
   are `kind: "fix"`.
5. **The plan assumes each filed MR merges; a decline is decided case by
   case.** A new status, `declined`, is for a filed MR that upstream closed
   without merging, or one a maintainer refused. A declined patch has two
   possible ends:
   - the change is reworked and filed as a new MR, which replaces the patch;
   - the patch is dropped from the stack, and the port change that followed
     it is reverted in the same PR.

   It is never kept carried. Which of the two applies is decided by the
   maintainer for each case when it happens; this ADR does not choose ahead
   of time. Until then the patch stays in the stack, and the port keeps
   following it.
6. **Each carried patch's effect on output is measured on the corpus.** The
   oracle is built twice, through patch N−1 and through patch N, and the two
   are compared with the existing bytediff tooling. The result is in the
   journal entry that carries the patch, and it can serve as evidence in the
   upstream MR: which corpus graphs change, and for an `output` patch how the
   crossings or other measures move. A patch marked `none` whose diff is not
   empty is wrong, and its entry is corrected before it lands.
7. **The survey also reports conformance against pristine graphviz.** Pristine
   16.1.3 stays the bisect build, as in ADR-0003. The overnight survey adds
   the number of ids that match it. This number is information, not a gate:
   it shows how far the north star has moved from the graphviz that users
   have.
8. **The pace of upstream review is watched.** Each manifest entry records the
   date its MR was filed (`filedOn`). The overnight report lists every `filed`
   patch with its MR's age, so a stalled MR shows without anyone looking for
   it. The maintainer decides what a stall calls for; the port does not change
   because of it.

## Patch life cycle

```plantuml
@startuml
[*] --> Draft
Draft --> Filed : maintainer files the upstream MR
Filed --> Merged : MR merged upstream
Filed --> Declined : MR closed or refused upstream
Merged --> Dropped : next pin move that contains the merge
Declined --> Draft : maintainer reworks it
Declined --> Dropped : maintainer drops it, port reverted
Dropped --> [*]
note right of Draft
  Topic branch in the fork.
  Port keeps the C behaviour.
end note
note right of Filed
  Carried in test/corpus/oracle-patches/.
  Port follows the patch.
end note
note right of Declined
  Still carried until the maintainer
  decides, case by case: rework as a
  new MR, or drop and revert the port.
end note
@enduml
```

| State | Where it lives | Port behaviour |
| --- | --- | --- |
| Draft | Topic branch from upstream `main` in the fork | C behaviour |
| `filed` | Carried patch, exported onto the pin; upstream MR open | Follows the patch |
| `merged` | Carried patch until the pin move that contains the merge | Follows the patch |
| `declined` | Carried patch until the maintainer decides | Follows the patch until then |
| Dropped | Deleted at the pin move | Follows upstream |

A `fix` patch has the same states. ADR-0003's `proposed` state (a fork issue,
no MR) applies to fixes only.

## Alternatives

- **A separate speed build, kept beside the oracle:** rejected. The speed
  changes that alter output would leave the port matching a build that is no
  longer the target, and the benchmark would time two programs that draw
  different graphs.
- **Carry a speed patch as soon as it is written, before the MR is filed:**
  rejected. It is the alternative ADR-0003 already rejects: an unfiled change
  can still change or be refused, and the work stops going upstream.
- **Keep a long-lived MR branch beside the speed branch, or a separate speed
  fork:** rejected. Every change would be kept in two places, an MR cut from a
  long-lived branch carries unrelated history, and a parallel fork of graphviz
  reads as poor citizenship. A topic branch from upstream `main` is both the
  MR and the source of the carried patch.
- **Keep a declined patch carried, for good or for a stated reason:**
  rejected (amendment of 2026-12-16). A patch upstream refused, kept alive only
  in the oracle, is a private fork of graphviz.
- **Choose now between rework and drop:** rejected as premature. A decline may
  only need a rework, or may show the change was wrong; the maintainer decides
  each case when it happens.
- **Port a speed change only when its output is unchanged:** rejected. The
  changes that matter most here change output.

## Consequences

- The port's target moves ahead of shipping graphviz by the filed MRs. A user
  who compares dot-engine with their own `dot` sees the carried patches. The
  README says that the target is graphviz plus the carried stack, and links
  the manifest.
- An `rng` patch moves many references at once, in neato, fdp and sfdp with a
  random start. The sweep gate allows no regressions, so a patch and the port
  change that follows it land in one dot-engine PR. Every reference that moves
  is journalled against the patch name, as ADR-0003 requires.
- CLAUDE.md names the carried build's C as the canonical specification, in
  place of `~/git/graphviz`, and its carve-out in "The C Source Is Sacred"
  covers carried speed patches as well as fixes.
- Work that follows acceptance:
  - `kind`, `outputEffect`, `filedOn` and `declined` in the manifest, its
    test and the patch README;
  - a way to build the oracle through patch N, for the comparison in
    decision 6 (`build-carried-oracle.sh` applies the whole series today);
  - the pristine count in the survey report (decision 7);
  - the MR ages in the overnight report (decision 8).
- A long stack makes each pin move larger. Merged patches still drop out at
  the move, so only `filed` and `declined` patches are rebased.

## Rollback

Reversible. Removing a speed patch from the series and rebuilding returns the
oracle to the fixes alone, and the port change that followed the patch is
reverted with it. Pristine 16.1.3 is never touched. Upstream MRs, once filed,
cannot be unpublished; the maintainer files each one.
