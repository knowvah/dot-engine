# Component map: what #298 touches

```plantuml
@startuml
title Components touched by #298
package "test/corpus" {
  [enumerate.ts\nMANUAL_QUARANTINE] as EN #lightgreen
  [corpus-manifest.json] as MF #lightgreen
  [corpus-manifest.test.ts] as MT #lightgreen
  [README.md totals] as RM #lightgreen
  [survey + walks] as WK #lightgray
  [registries / PARITY-*.md] as REG #lightgray
}
package "src/layout/dot" {
  [compound.ts / mincross-build.ts\n(comments only)] as PORT #lightyellow
  [compound-lhead-no-arrow-2874.test.ts] as PIN #lightgreen
}
package "docs" {
  [known-divergences.md] as KD #lightgreen
  [docs-site/*/divergences.md (23)] as LOC #lightgray
}
package "~/git/graphviz-16.1.2 (read-only)" {
  [tests/*.dot] as T
  [test_regression.py\ntest_2874 sources] as PY
}
[carried 16.1.2 dot] as DOT
EN --> MF : writes
EN --> T : walks
MT ..> MF : pins statuses
MT ..> T : fresh enumeration
WK --> MF : reads applicable ids
WK --> DOT : reference
WK ..> REG : maintainer's pre-merge survey only
PIN --> PORT : renders through
PIN ..> PY : sources copied verbatim
PIN ..> DOT : native plain captured once
LOC ..> KD : includes (left stale, #311)
@enduml
```

Green: changed. Yellow: comment lines at most. Grey: unchanged by this mission.
