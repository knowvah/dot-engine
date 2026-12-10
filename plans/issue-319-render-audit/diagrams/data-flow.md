# Data flow: anchor data, C vs port (proposed)

## C: one resolution per object, every renderer

```plantuml
@startuml
participant "emit_node /\nemit_edge" as E
participant "initObjMapData\n/ initMapData" as M
participant "job->obj" as O
participant "codefn\n(poly/record_gencode)" as C
participant "emit_html_label\n(allocObj, initAnchor)" as H
participant "renderer\n(svg, map, plain, json…)" as R
E -> M : push obj; resolve url, tooltip,\ntarget, id (\\-substituted)
M -> O : store fields
E -> C : codefn(job, n)
C -> O : read url / explicit_tooltip
C -> R : begin_anchor(obj->url, …, obj->id)
C -> H : emit_label
H -> O : copy url, tooltip, target
H -> R : cell anchor (anchorId++ always)
E -> R : emit_end_edge → emit_edge_label ×4\n(every renderer)
@enduml
```

## Port after this mission

```plantuml
@startuml
participant "renderNode /\nrenderEdge /\nrenderCluster" as E
participant "resolveNodeAnchor (T1)\nresolveEdgeAnchor\nresolveObjAnchor" as M
participant "job.obj" as O
participant "polyGencode /\nrecordGencode (T1)" as C
participant "emitHtmlLabel\n(anchorBase seeded\nafter resolve)" as H
participant "renderer.endEdge →\nrenderEdgeLabels (T3)" as L
participant "svg / map writers\n(read obj.id, T2;\nmapTransform rotation, T4)" as R
E -> M : resolve before\nsetHtmlAnchorObj
M -> O : url, tooltip, target,\nid (substituted, T2)
E -> C : codefn
C -> O : read obj (AD-2)
C -> R : beginAnchor
C -> H : label
H -> O : copy owner fields
E -> L : every renderer\n(map, plain, json added)
L -> R : label anchors + cell anchors
@enduml
```
