# How an end point finds its triangle

```plantuml
@startuml
start
:triangulate the polygon;
if (does a triangle hold the point?) then (yes)
  :use the first, as before;
else (no)
  :squared distance to each side of each triangle;
  if (is the nearest less than 1e-6 away?) then (yes)
    :use the nearest, the first of equals;
  else (no)
    :warn "not in any triangle", return null;
    stop
  endif
endif
:route through the triangles;
stop
@enduml
```
