<!-- SPDX-License-Identifier: EPL-2.0 -->

# From input to chkNum's message

```plantuml
@startuml
actor Caller
participant "parse" as Parse
participant "scanNumberAmbiguities" as Scan
participant "agwarningf" as Warn
alt string
  Caller -> Parse : "width=2é"
  Parse -> Parse : toWellFormed
else Uint8Array
  Caller -> Parse : the UTF-8 bytes of the same text
  Parse -> Parse : decodeBytes
end
Parse -> Scan : decoded text, one path
Scan -> Scan : yytext = "2" + escape of C3 (U+DCC3)
Scan -> Warn : badly delimited number '2\udcc3'
Warn -> Caller : message: encodeBytes gives 32 C3,\na console shows U+FFFD
@enduml
```
