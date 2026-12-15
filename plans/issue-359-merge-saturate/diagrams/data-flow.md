<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: from a merge to the overflow check

```plantuml
@startuml
participant "class1, flat_rev,\nmergevirtual, ..." as C
participant "mergeOneway" as M
participant "basicMerge" as B
participant "xCutval\n(network simplex)" as X
C -> M : e, rep
alt rep is e.to_virt, or e is rep.to_virt
  M --> C : warn "merge_oneway glitch"
else
  M -> B : e.to_virt = rep
  B -> B : rep.minlen = max(rep, e)
  loop rep, rep.to_virt, ...
    B -> B : count += e.count\nxpenalty += e.xpenalty\nweight = saddSaturate(weight, e.weight)
  end
end
C -> X : merged weight <= INT_MAX
X -> X : throws only when the sum\nat a node passes INT_MAX
@enduml
```
