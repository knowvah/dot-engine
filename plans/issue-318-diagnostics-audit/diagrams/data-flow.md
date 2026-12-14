# Data flow: how a C diagnostic reaches the caller

Current (after this mission; the dashed message is what each task adds at
its C site).

```plantuml
@startuml
title A layout-phase warning, C vs port
participant "caller" as U
participant "render() / parse()" as R
participant "layout function\n(e.g. makeCompoundEdge)" as L
participant "agerr.ts\nagwarningf / agerrorf / agerr('prev')" as A
participant "agseterrf callback\nor console" as S

U -> R : render(graph, fmt, {engine})
R -> L : layout phase
L --> A : agwarningf(C text, no trailing \\n)
A -> S : "Warning: " + text + "\\n"
note right of A
  AGPREV continues the last level
  (init_rank's tab list,
  install_in_rank's single line)
end note
L -> L : C's control flow after the site\n(return / continue / re-parse)
R --> U : output (port renders even\nafter an error: #299 not ported)
@enduml
```

```plantuml
@startuml
title Registry regeneration (T1, T7)
participant "cli.ts" as C
participant "scan.ts scanC" as SC
participant "scan.ts scanPort" as SP
participant "join + mergeRows" as J
database "failure-sites.json" as F
C -> SC : graphviz-16.1.2 lib/ + plugin/ (.c)
SC --> C : sites: agerrorf, agwarningf, agerr-prev, exit, ...
C -> SP : src/ (.ts)
SP --> C : @see tags, throws, agerr calls
C -> J : C sites x port symbols (by @see)
J -> F : rows; hand class/note kept by id
note right of F
  failure-sites.test.ts: every diagnostic row
  is mirror or has a "not needed" / "deferred" note
end note
@enduml
```
