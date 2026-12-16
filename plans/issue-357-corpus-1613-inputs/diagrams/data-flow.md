# Data flow: from a manifest entry to a verdict

How one admitted id (for example `2750`) reaches a survey verdict once T1 has made it
`applicable`. The survey itself runs at the maintainer's pre-merge run, not in this
mission (AD-4); T2's harness follows the same path for the eight ids.

```plantuml
@startuml
participant "enumerate.ts" as E
participant "corpus-manifest.json" as M
participant "survey.ts" as S
participant "native carried 16.1.3" as N
participant "port worker" as P

E -> M : entry {status: applicable}
S -> M : read applicable ids
S -> N : dot -Tsvg <id>.dot (cwd corpus root)
alt native writes no document (2750: x_cutval exit 1)
  N --> S : exit 1, stderr "Error: overflow ..."
  S -> S : verdict oracle-error\n(port not rendered)
else native renders (the other seven)
  N --> S : svg
  S -> P : render <id>.dot
  P --> S : svg, stderr
  S -> S : diffVerdict at 0.01\n-> conformant / structural / diverged
end
S -> S : conformant ids feed the format\nand engine walks
@enduml
```
