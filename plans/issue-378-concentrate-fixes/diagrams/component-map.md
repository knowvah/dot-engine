<!-- SPDX-License-Identifier: EPL-2.0 -->

# Touched components

```plantuml
@startuml
component "classify.ts\nclass2" as classify #LightYellow
component "cluster.ts\ninterclexp" as cluster #LightYellow
component "conc.ts\nmergeVirtual, portcmp" as conc #LightYellow
component "common/splines-clip.ts\nclipAndInstall" as clip #LightYellow
component "cluster-path.ts\nmapPath" as path
component "edge-route-chain.ts\nsplines pass" as route
component "neato, fdp, ... splines" as other

classify --> cluster : expand
cluster --> path : make_interclust_chain
cluster --> conc : fast graph
conc --> route : merged chains
route --> clip
other --> clip : shared, output unchanged
@enduml
```
