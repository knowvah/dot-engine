<!-- SPDX-License-Identifier: EPL-2.0 -->

# Touched components

```plantuml
@startuml
component "mincross-order.ts\nmincrossStep, medians" as order
component "mincross-reorder.ts (new)\nreorder, reorderBubble, reorderChains" as reorder
component "mincross-cross.ts\nleft2right, exchange (one export added)" as cross
component "mincross-utils.ts\nMincrossContext + chainScratch" as utils
component "mincross-reorder-equiv.test.ts (new)\nthe old sort as reference" as equiv
order --> reorder
reorder --> cross
reorder --> utils
equiv --> reorder
@enduml
```
