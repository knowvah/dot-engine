# Data flow: one image row (`2821_0`, svg)

Proposed state after T1 and T2.

```plantuml
@startuml
participant "survey.ts" as S
participant "native dot\n(cwd = corpus root)" as N
participant "render-one.ts" as W
participant "corpus-image-sizer.ts" as Z
participant "port (src/)" as P
participant "compareSvg" as C

S -> N : spawn -Tsvg <abs input>, cwd=ROOT
N -> N : safefile("2821.png") opens ROOT/2821.png
N --> S : svg with <image ... width="0px">
S -> W : spawn tsx render-one <abs input> (env carries CORPUS_ROOT)
W -> Z : registerCorpusImageSizer(bytes)
Z -> Z : parse -> root imagepath
W -> P : renderSvg(text)
P -> Z : sizer("2821.png")
Z -> Z : resolve like safefile, imagetype, png_size
Z --> P : { w: 1, h: 1 }
P --> W : svg with <image ... width="0px">
W --> S : stdout
S -> C : compare(port, native)
C --> S : conformant
@enduml
```
