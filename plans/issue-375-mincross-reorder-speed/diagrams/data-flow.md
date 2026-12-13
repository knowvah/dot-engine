<!-- SPDX-License-Identifier: EPL-2.0 -->

# One `reorder` call

```plantuml
@startuml
start
:mincrossStep: medians(r) sets mval;
if (reorderIsPositional?) then (yes)
  :reorderChains: walk the rank once with findComparable;
  while (next chain?) is (yes)
    :chainPass until sorted;
    :rotate each run of equal values
    by the passes left (reverse only);
    :write nodes back at the saved orders;
  endwhile (no)
else (no: flat matrix, or clusters that can trade places)
  :reorderBubble: full passes;
  :stop at a pass that exchanges nothing;
endif
if (any exchange? (AD-2)) then (yes)
  :invalidateRank: r and r-1;
endif
stop
@enduml
```
