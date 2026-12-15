<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: a diverged row's status (proposed)

```plantuml
@startuml
title How a diverged twopi xdot row gets its status after #391
participant "engine-walk" as W
participant "probeOracleDraws" as P
participant "pin list" as J
participant "draw cache" as C
participant "native dot" as N

W -> W : compareXdot(port, oracle) fails
W -> P : classifyDivergence(key)
P -> J : pinnedDraws(key)
alt pinned
  J --> P : nDraws (measured, >= 2)
  P --> W : nondeterministic, nDraws
else not pinned
  P -> C : readOracleDraws(key)
  alt recorded
    C --> P : nDraws
  else absent
    P -> N : 3 uncached renders
    N --> P : outputs
    P -> C : recordOracleDraws(key, n)
  end
  P --> W : nondeterministic iff n >= 2
end
W -> W : status = oracle-nondeterministic or diverged
@enduml
```
