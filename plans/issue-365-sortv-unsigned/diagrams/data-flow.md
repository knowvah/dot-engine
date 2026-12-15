<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: from `sortv` to the cell order

```plantuml
@startuml
participant "twopi / sfdp / neato\n(ccomps, pccomps)" as E
participant "dot layoutAndPack\n(cccompsWithClusters)" as D
participant "putGraphs /\npackComponentsClusterAware" as P
participant "scanfUnsigned\n(new)" as S
participant "arrayRects:\nsortAInfo + gvQsort" as A
E -> P : components (a user _cc_<n> is reused)
D -> P : components (always new: #349)
loop each component
  P -> S : attrs.get("sortv")
  S --> P : %u value, or null -> 0
end
P -> A : pinfo.vals
A -> A : cmpByUserVals (sign only, AD-3)
@enduml
```
