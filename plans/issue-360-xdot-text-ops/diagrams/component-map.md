<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map: touched files

```plantuml
@startuml
package "src/gvc" {
  [emit-xdot.ts: emitXdot (comment only)] as E
}
package "test/golden" {
  [draw-replay.test.ts] as D
  [inputs/draw-replay-text-*.dot] as IN
  [refs/ and refs-xdot/ draw-replay-text-*] as R
}
package "docs" {
  [known-divergences.md: bullet deleted] as K
}
package "docs-site" {
  [<23 locales>/divergences.md: bullet deleted] as L
}
D --> E : renders through
D --> IN : reads
D --> R : compares with
L ..> K : translates
@enduml
```
