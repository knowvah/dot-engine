<!-- SPDX-License-Identifier: EPL-2.0 -->

# Touched components

```plantuml
@startuml
package "entries" {
  [src/index.ts] as root
  [src/api/index.ts] as api
  [src/render/index.ts] as render
}
package "src/gvc" {
  [device.ts] as device
  [device-edge.ts (new)] as deviceEdge
  [edge-labels.ts] as labels
  [job.ts] as job
  [obj-state.ts (new)] as objState
  [context.ts] as context
}
package "src/render" {
  [svg.ts] as svg
  [dot.ts] as dot
  [json.ts] as json
  [map.ts] as map
}
[src/model/*] as model
[src/xdot/types.ts] as xdot
[typedoc.json] as typedoc

device --> deviceEdge : re-exports renderEdge
deviceEdge --> labels : renderEdgeLabels
job --> objState : re-exports
deviceEdge ..> svg : beginEdge / endEdge
deviceEdge ..> dot : beginEdge / endEdge
deviceEdge ..> json : beginEdge / endEdge
deviceEdge ..> map : beginEdge / endEdge
root --> api : export *
root --> render : export *
root --> job : enum values, types
root --> context : enum values
api --> model : types
render --> xdot : types
typedoc ..> root : checks
@enduml
```
