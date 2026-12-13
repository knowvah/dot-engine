<!-- SPDX-License-Identifier: EPL-2.0 -->

# A repeated edge out of a cluster

`digraph { concentrate=true; subgraph cluster { a } a -> b -> c; a -> c; a -> c }`

```plantuml
@startuml
participant class2
participant interclexp
participant dotConcentrate
participant "splines pass" as splines

class2 -> class2 : first a -> c: virtual chain
alt before
  class2 -> class2 : second a -> c: merged into the chain, put in ND_other
  class2 -> interclexp
  interclexp -> interclexp : merged again, ND_other
  interclexp -> dotConcentrate
  dotConcentrate -> dotConcentrate : may drop the chain (ports not compared)
  dotConcentrate -> splines
  splines -> splines : routes the second as an edge of its own
else after
  class2 -> class2 : second a -> c: IGNORED
  class2 -> interclexp
  interclexp -> interclexp : skips it
  interclexp -> dotConcentrate
  dotConcentrate -> dotConcentrate : merges only edges with equal ports
  dotConcentrate -> splines
  splines -> splines : draws one edge, its head clipped with its own port
end
@enduml
```
