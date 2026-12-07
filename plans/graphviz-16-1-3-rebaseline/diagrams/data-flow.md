# Data flow — from oracle flip to classified changes

```plantuml
@startuml
participant "T2 carried patch\n(e0c59b69a)" as T2
participant "T3+T4\noracle defaults,\npending inputs" as T3
participant "T6 carried build,\npreflight" as T6
participant "T7 native timings" as T7
participant "T8 dot survey" as T8
participant "T9–T12\nwalks, attribution,\noracle errors" as W
participant "$BASE/diff/*.tsv" as D
participant "T13a/b classify\n(16.1.2 vs 16.1.3 native)" as C
participant "T14 registries\nT15 goldens\nT16 docs" as R
participant "T17 close-out" as T17

T2 -> T6 : patch series
T3 -> T6 : paths = 16.1.3 carried
T6 -> T6 : build, plugin dirs, self-check,\nbundle hash == e08b9daf
T6 -> T7 : old registries copied to $BASE/old
T7 -> T8 : native-timings.json (per-id budgets)
T8 -> W : parity.json conformant set (walk scope)
T8 -> D : parity.tsv vs 8247c3f2 survey
W -> D : per-file verdict diffs
D -> C : every changed id
C -> C : group: 16.1.3 commit+issue,\nport commit on main,\nnative variance, NEW issue
C -> R : classification/*.md
R -> T17 : registries, refs, docs
T17 -> T17 : bundle hash, gates,\nissue comments, planned stop
@enduml
```
