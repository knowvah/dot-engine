# Component map: what the mission touches

```plantuml
@startuml
title issue #299: touched files and what they read
component "docs/known-divergences.md\n#render-skip-16-1-2" as DOC
component "docs/adr/0004\npoint 5 Outcome" as ADR
component "known-divergences-examples.test.ts" as TEST
database "parity.json\n(dot survey)" as SURVEY
database "oracle-errors-{fdp,twopi}.json\n*-parity-{fdp,twopi}.json" as ENG
database "accepted-divergences*.json" as ACC
database "corpus-manifest.json" as MAN
component "docs-site/divergences.md\n(@include)" as SITE

TEST --> SURVEY : 34 ids oracle-error;\n7 absent or oracle-error
TEST --> MAN : 7 admitted ids applicable
TEST --> ENG : 5 engine ids oracle errors
TEST --> ACC : no id-keyed entry
TEST --> DOC : every roster id in section;\nheading says not ported
SITE --> DOC : includes verbatim
ADR --> DOC : links the ruling
@enduml
```
