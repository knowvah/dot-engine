<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: the port angle

How one `atan2` result reaches the layout (after the mission).

```plantuml
@startuml
participant "fdp layout\n(layout.ts)" as L
participant "getEdgeList\n(ports.ts)" as G
participant "initPositions\n(tlayout-init.ts)" as T
participant "libmAtan2\n(libm-atan2.ts)" as A
participant "tlayout force loop" as F
L -> G : cluster port node, neighbours
G -> A : atan2(dy, dx)
A --> G : correctly rounded angle
G --> L : erecs sorted by angle -> port alpha
L -> T : ports, pinned bbox
T -> A : atan2(Ht, Wd) (n_pos > 1)
A --> T : ellipse angle
T -> T : Wd/cos(alpha), Ht/sin(alpha)\nport pos = Wd*cos, Ht*sin (Math.cos/sin, unmodelled)
T -> F : initial positions
F --> L : 300 iterations amplify any last-bit difference
@enduml
```
