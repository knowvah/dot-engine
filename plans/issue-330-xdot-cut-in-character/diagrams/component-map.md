<!-- SPDX-License-Identifier: EPL-2.0 -->

# Touched components

```plantuml
@startuml
component "xdot/parse.ts\nparseString, copyCounted, gradients" as parse #LightYellow
component "common/byte-string.ts\nisEscapeCode" as bytes
component "gvc/init-xdot.ts\n_background" as init
component "render/json.ts\nstored draw attributes" as json
component "render/xdot-public.ts\ngetDrawOps" as pub
component "docs/known-divergences.md\nA16" as docs #LightGreen

init --> parse : parseXDot
json --> parse : parseXDot
pub --> parse : parseXDot
parse --> bytes : an escape is 1 byte
parse ..> docs : the dropped bytes
@enduml
```
