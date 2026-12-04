# Data flow: a layout error, native `dot` 16.1.2 vs the port

The behaviour the doc entry records (no change in this mission).

```plantuml
@startuml
title Layout error: dot command (16.1.2) vs libgvc / the port
participant "cmd/dot/dot.c:main" as CLI
participant "libgvc\ngvLayout / gvRender" as GVC
participant "cgraph agerr" as ERR
participant "port renderSvg" as PORT

== native dot 16.1.2 ==
CLI -> GVC : gvLayoutJobs(G)
GVC -> ERR : agerr(AGERR, "ordering 'bogus' ...")
ERR --> CLI : message on stderr
CLI -> ERR : agreseterrors() returns 1
CLI -> CLI : skip gvRenderJobs; exit 1, 0 bytes

== libgvc caller, and the port ==
PORT -> GVC : layout (port of gvLayout)
GVC -> ERR : agerr(AGERR, ...)
ERR --> PORT : console.error, or the agseterrf handler
PORT -> GVC : render (port of gvRender)
GVC --> PORT : SVG document (1294 bytes on the probe)
@enduml
```
