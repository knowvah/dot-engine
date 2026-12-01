# Data flow: a byte from input to output (proposed)

```plantuml
@startuml
title issue #207: byte-faithful input (proposed)
start
:caller passes Uint8Array to parse;
:decodeBytes: valid UTF-8 -> characters,\neach invalid byte -> U+DC00+byte;
:grammar: escapes are name characters;
:make_label: charset dispatch;
if (GD_charset == latin1?) then (yes)
  :latin1ToUTF8 per code unit:\nU+DCxx -> U+00xx;
else (no, utf-8)
  :htmlEntityUTF8: encodeBytes, C byte scan,\ndecodeBytes; warn once per graph;
endif
:estimate_text_width_1pt over encodeBytes:\none width per raw byte;
:renderers: xdot T count = byteLength,\nlabel text as decoded;
:caller writes encodeBytes(output):\nescape -> its raw byte;
stop
@enduml
```

String input takes the same path from `toWellFormed` onward, and has no
escapes, so every step behaves as it does today.
