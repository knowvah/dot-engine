<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data flow: where a text op's span is built, or not

```plantuml
@startuml
participant "init_xdot\n(emit.c:72)" as I
participant "neato_layout" as N
participant "init_nop\n(neatoinit.c:511)" as NOP
participant "xdotBB\n(emit.c:3110)" as BB
participant "emit_xdot\n(emit.c:1337)" as E
participant "gvrender_textspan\n(gvrender.c:385)" as T

I -> I : parse _background / _draw_ into ops\n(span = NULL, bb = 0)
alt neato -n (Nop set by args.c:51-58) — not in the port
  N -> NOP : Nop != 0
  NOP -> BB : GD_drawing(g)->xdots
  BB -> BB : T op: span with DEFAULT_FONTNAME,\nDEFAULT_FONTSIZE, masked fontflags; op->bb
  E -> T : span built
  T -> T : draws the text
else every other path (all the port has)
  E -> T : span NULL
  T -> T : 16.1.3: returns (gvrender.c:389)\n16.1.2: dereferenced NULL, crashed
end
note over E : port: emitXdot skips the op\n(emit-xdot.ts:229), same output
@enduml
```
