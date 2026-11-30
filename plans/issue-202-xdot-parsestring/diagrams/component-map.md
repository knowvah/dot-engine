# Component map: modules touched

```plantuml
@startuml
package "src/xdot" {
  [parse.ts] as P #lightyellow
  [parse-int-string.test.ts] as T #lightgreen
  [misc.ts\nsprintXDot] as M
}
package "plans/issue-202-xdot-parsestring/harness" {
  [xdot-native.c\n(libxdot)] as N
  [xdot-port.ts] as XP
  [compare-probes.sh] as CP
}
T --> P : tests
XP --> P : parseXDot
XP --> M : sprintXDot
N ..> XP : same cases.txt, compared
CP --> P : via bundle, _background
@enduml
```

Yellow: modified. Green: new.
