<!-- SPDX-License-Identifier: EPL-2.0 -->

# A count that ends inside a character

`F 14 1 -ÿ c 7 -#ff0000 P 3 0 0 10 0 0 10`, where `ÿ` is the bytes `C3 BF`

```plantuml
@startuml
participant parseXDotFOn
participant parseFontOp
participant parseString

parseXDotFOn -> parseFontOp : "14 1 -ÿ c 7 ..."
parseFontOp -> parseString : "1 -ÿ c 7 ..."
alt before
  parseString --> parseFontOp : "ÿ", pos after ÿ
  parseFontOp --> parseXDotFOn : font op
  parseXDotFOn -> parseXDotFOn : reads c and P, no error
else after
  parseString --> parseFontOp : "", pos at ÿ, cut 1
  parseFontOp --> parseXDotFOn : font op
  parseXDotFOn -> parseXDotFOn : ÿ starts no op:\nXDOT_PARSE_ERROR, stop
end
@enduml
```

# A gradient: a string in a string

`c 17 -[0 0 1 1 1 0 1 -ÿ`

```plantuml
@startuml
participant parseColorOp
participant "parseString\n(colour)" as outer
participant "parseXDotColorAt,\nlinGradient, parseStops" as grad
participant "parseString\n(stop)" as inner

parseColorOp -> outer : count 17
outer --> parseColorOp : "[0 0 1 1 1 0 1 -", cut 1
parseColorOp -> grad : the string, tail 1
grad -> inner : "1 -", tail 1
inner --> grad : "", because the 1 byte owed is in the tail
grad --> parseColorOp : gradient with one stop
@enduml
```
