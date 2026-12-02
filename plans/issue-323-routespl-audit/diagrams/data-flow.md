# routesplines_ flow (C order), with the diagnostics this mission ports

Red notes are the sites the port lacks at base `0fd71f5e`.

```plantuml
@startuml
title routesplines_ (routespl.c:256-559), port routeSplinesInternal
start
:walk pp->data via ED_to_orig to a NORMAL edge;
if (found?) then (no)
  #pink:agerrorf "cannot find NORMAL edge" (T3);
  stop
endif
:checkpath(boxn, boxes, pp);
if (box list) then (all degenerate)
  :agerrorf "below threshold" + printpath (ported, #151);
  stop
elseif (box 0 or box bi+1 inverted) then
  #pink:agerrorf "box N has LL coord > UR coord" + printpath (T1, #227);
  stop
endif
:flip boxes if boxes[0].LL.y > boxes[1].LL.y;
if (tail == head?) then (yes)
  #pink:agerrorf "edge is a loop at %s", boxes stay flipped (T3);
  stop
endif
:forward and reverse polygon loops;
if (prev/next illegal?) then (yes)
  #pink:agerrorf "illegal values ... line 340 | 374" (T1, #229);
  stop
endif
:unflip; reset box x extents;
if (Pshortestpath < 0?) then (yes)
  :agerrorf "Pshortestpath failed" (ported);
  stop
endif
if (polyline?) then (yes)
  :make_polyline;
else (no)
  if (Proutespline < 0?) then (yes)
    #pink:agerrorf "Proutespline failed" (T3; signal from #302);
    stop
  endif
endif
if (horizontal or vertical?) then (yes)
  :trivial bounds;
else (no)
  :limitBoxes loop, LOOP_TRIES;
  if (still unbounded?) then (yes)
    #pink:agwarningf "Unable to reclaim box space" (T3, #276);
    :make_polyline + limitBoxes (ported);
  endif
endif
:return ps;
stop
@enduml
```
