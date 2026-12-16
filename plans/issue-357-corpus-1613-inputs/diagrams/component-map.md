# Component map: issue #357

The components the mission touches (bold notes) and those that read its output. No
library code changes.

```plantuml
@startuml
skinparam componentStyle rectangle
package "test/corpus" {
  [enumerate.ts\nMANUAL_QUARANTINE] as ENUM
  [corpus-manifest.json] as MAN
  [corpus-manifest.test.ts] as MT
  [README.md totals] as RD
  [survey.ts / walks] as SV
}
package "src (tests only)" {
  [five *-28xx.test.ts pins] as PINS
}
package "docs" {
  [known-divergences.md] as KD
}
package "plan" {
  [harness/classify.mjs] as CL
  [classification.md] as CM
}
[native carried 16.1.3] as NAT
[port library (unchanged)] as LIB

ENUM --> MAN : generates
MT --> MAN : pins totals and entries
RD ..> MAN : documents totals
SV --> MAN : reads applicable ids\n(maintainer's pre-merge run)
CL --> MAN : reads 8 ids
CL --> NAT : renders
CL --> LIB : renders
CL --> CM : writes rows
KD ..> CM : summarises
PINS --> LIB : renders inline sources
PINS ..> NAT : captured output
note right of ENUM : T1 deletes 8 lines
note right of PINS : T3 adds
note right of KD : T4 edits 2 paragraphs
@enduml
```
