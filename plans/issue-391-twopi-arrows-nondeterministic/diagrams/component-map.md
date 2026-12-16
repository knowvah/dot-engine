<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map: issue #391

```plantuml
@startuml
title Components touched by #391 (proposed)
component "engine-walk.ts" as walk
component "json-walk.ts" as jwalk
component "oracle-nondeterminism.ts\n(probe + pins)" as probe #lightyellow
file "oracle-nondeterministic.json\n(new pin list)" as pins #lightyellow
component "oracle-env.ts\n(draw cache)" as env
database "~/.cache draws\n(machine-local)" as cache
file "parity-twopi.jsonl/.json" as rows #lightyellow
component "parity-report.ts" as report
file "PARITY-twopi.md / PARITY.md" as dash #lightyellow
file "known-divergences.md A1" as docs #lightyellow
file "oracle-pins.test.ts\n(fitness)" as fit #lightyellow

walk --> probe : classifyDivergence on diverge
jwalk --> probe : classifyDivergence on diverge
probe --> pins : reads first
probe --> env : reads/records when unpinned
env --> cache : nDraws per id
walk --> rows : writes rows
report --> rows : reads
report --> dash : writes
fit --> pins : reads
fit --> rows : checks status
docs ..> pins : cites
@enduml
```
