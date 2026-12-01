# Component map (proposed)

```plantuml
@startuml
title issue #207: modules that use the byte primitive (proposed)
package "src/common" {
  [byte-string.ts] as BS
  [html-entities.ts] as HE
  [textmeasure.ts] as TM
  [make-label.ts / subst.ts] as ML
  [htmltable-attr-warn.ts\nhtmltable-lex-expat.ts] as HT
}
package "src/parser" {
  [index.ts parse] as P
  [scan-token.ts] as ST
}
package "src/render" {
  [dot/xdot-ops.ts utf8Len] as XO
  [map.ts agstrcanonText] as MP
  [json.ts latin1Reencode] as JS
}
[xdot/parse.ts cpByteLen] as XP
[index.ts exports encodeBytes] as IX
[test/corpus render-one*\ntest/tools/bd-job] as H

P --> BS : decodeBytes / toWellFormed
HE --> BS : encode, C scan, decode
ML --> HE : charset dispatch
TM --> BS : encodeBytes per label
ST --> BS : firstBytes
HT --> BS : byte counts
XO --> BS : byteLength
MP --> BS : encode + decode
JS --> BS : encodeBytes
XP --> BS : escape = 1 byte
IX --> BS : re-export
H --> P : parse(Uint8Array)
H --> IX : encodeBytes(output)
@enduml
```
