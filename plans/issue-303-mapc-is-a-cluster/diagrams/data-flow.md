# Data flow: `2717`'s edge `cluster_big_cats -> domestic_cats`

`domestic_cats` is a subgraph with `cluster=true`, so fdp's `mkClusters` puts
it in the cluster tree, and `mkClustMap` maps its name.

```plantuml
@startuml
start
:checkCompound(e: cluster_big_cats -> domestic_cats);
:tg = mapc(cluster_big_cats) = cluster_big_cats;
if (port base: name starts with "cluster"?) then (domestic_cats: no)
  :hg = null;
  :clustNode(tail) only;\nnode domestic_cats survives;
  :extra node in plain/json,\ndifferent fdp layout (diverged);
  stop
else (16.1.2: cmap hit and is_a_cluster)
  :hg = domestic_cats cluster;
  :clustNode(tail), clustNode(head);\nnode domestic_cats deleted;
  :layout equals native majority draw;
  stop
endif
@enduml
```
