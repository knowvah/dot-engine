# Component map — what #356 touches

Shaded components change; `src/` is read-only (bundle hash proves it).

```plantuml
@startuml
skinparam componentStyle rectangle
skinparam rectangle<<changes>> {
  BackgroundColor #FFF2CC
}

package "native oracle (local builds)" {
  [16.1.3 carried build\n~/git/sseely/graphviz-carried-1613\n(16.1.3 + e0c59b69a)] <<changes>> as C13
  [16.1.3 pristine build\n~/git/graphviz-16.1.3] as P13
  [16.1.2 carried build\n(classification only)] as C12
  [/tmp/ghl1613-carried{,-all}] <<changes>> as D13
}

package "test/corpus" {
  [oracle-patches/\n0001 = upstream e0c59b69a] <<changes>> as PATCH
  [oracle-paths.mjs\n+ 2 shell scripts] <<changes>> as OP
  [enumerate.ts\ncorpus-manifest.json] <<changes>> as EN
  [walkers\nsurvey, engine, json, map, plain, xdot, dot] as W
  [registries\nparity*, oracle-errors*, attribution*, native-timings] <<changes>> as R
  [hand registries\naccepted-divergences*, engine-exclusions] <<changes>> as H
  [failure-sites.json] <<changes>> as FS
}

package "test/golden" {
  [gen-svg-refs.ts / gen-xdot-refs.ts] as G
  [refs, refs-xdot, known-failing.json] <<changes>> as GR
}

package docs {
  [ADR-0006 (new), ADR-0003/0004 notes] <<changes>> as ADR
  [known-divergences.md, PARITY*.md,\ndocs-site divergences (24 copies)] <<changes>> as KD
}

[src/ (port)] as SRC

PATCH --> C13 : build-carried-oracle.sh applies
OP --> W : paths, version
OP --> G : paths
EN --> W : applicable ids\n(7 pending-input skipped)
W --> C13 : native renders
C13 --> D13 : plugins 8.0.18
W --> SRC : port renders
W --> R : writes
R --> H : staleness test
G --> C13 : native refs
G --> GR : writes
C12 ..> R : T13 native diff\n16.1.2 vs 16.1.3
P13 ..> EN : corpus root tests/
P13 ..> FS : C root lib/
R --> KD : counts
@enduml
```
