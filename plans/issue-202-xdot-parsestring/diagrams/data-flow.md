# Data flow: where xdot strings are parsed

```plantuml
@startuml
left to right direction
rectangle "_background attr" as bg
rectangle "_draw_ family attrs\n(written by render)" as dr
rectangle "init-xdot.ts\ninitXdot" as ix
rectangle "render/json.ts" as js
rectangle "render/xdot-public.ts\ngetDrawOps" as gd
rectangle "xdot/parse.ts\nparseXDot → parseOp" as px
rectangle "parseString\n(skip to '-': AD-1)" as ps #lightyellow
rectangle "parseInt_\n((int)strtol: AD-2)" as pi #lightyellow
rectangle "parseAlign" as pa
bg --> ix : string
dr --> js : stored string
dr --> gd : stored string
ix --> px : parseXDot
js --> px : parseXDot
gd --> px : parseXDot
px --> ps : F, c, C, T, I, S ops
px --> pa : T op
ps --> pi : byte count
pa --> pi : align
@enduml
```
