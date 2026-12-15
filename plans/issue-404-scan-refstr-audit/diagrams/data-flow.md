# Data flow: input to a reader (after the mission)

```plantuml
@startuml
title An html value or name, from input to a reader
participant "parse(bytes | string)" as P
participant "dot.pegjs\n(BOM rule, HtmlString)" as G
participant "number-scan /\nscan-token" as L
participant "builder\n(IdMap, nodes)" as B
participant "AttrMap" as M
participant "label init\n(aghtmlstr sites)" as H
participant "other readers\n(layout, svg, json)" as R
participant "writers\n(dot, plain)" as W

P -> G : decodeBytes or toWellFormed text\n(no U+DFFF can survive)
P -> L : same text, fromBytes flag
L --> P : chkNum / aagerror messages\n(lead byte, #line file)
G -> B : <x> as markHtml(x) = U+DFFF + x
B -> M : value stored raw (mark kept)
B -> B : name stored raw (identity)
H -> M : getRaw(k): mark tells html
R -> M : get(k): text, as agxget
R -> B : agNameOf(obj): text, as agnameof
W -> M : iterate raw: isHtmlValue -> <...>
@enduml
```
