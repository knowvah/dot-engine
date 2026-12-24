<!-- SPDX-License-Identifier: EPL-2.0 -->

# Components touched by #415

```plantuml
@startuml
skinparam componentStyle rectangle
package "src/parser" {
  [index.ts\nparse, parseDecoded] as Index
  [lex-diagnostics.ts\nwarnLexed] as Diag
  [number-scan.ts\nyytext, message] as Num
  [scan-chars.ts\nscanAtom (unchanged)] as Chars
}
[common/byte-string.ts\n(unchanged)] as Bytes
[common/agerr.ts\n(unchanged)] as Agerr
Index --> Diag : LexedText (no fromBytes)
Diag --> Num : scan, then message
Num --> Chars : NUMBER as matched
Num --> Bytes : encodeBytes, first byte
Diag --> Agerr : agwarningf
@enduml
```
