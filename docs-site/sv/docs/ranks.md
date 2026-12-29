---
description: Placera noder på samma nivå
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ranger

dot placerar varje nod på en nivå, som kallas rang. En kant leder från sin rang till en
lägre. Med de här attributen kan du ändra var en nod hamnar.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Skriv det i en [delgraf](./attributes#syntax-subgraph) med de noder som det gäller; `{ … }`
räcker. På en nod gör det ingenting.

- **`same`**: de här noderna är på en och samma rang.
- **`min`**, **`max`**: på den första rangen, eller på den sista.
- **`source`**, **`sink`**: detsamma, men på en rang som ingen annan nod är på.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Om två av noderna är i olika kluster, ange även [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Med `false` ritas kanten men avgör inte rangerna. Utan det skulle `c` vara under `b` här:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Som standard hittar dot varje klusters ranger för sig. Ett `rank=same` med noder från två
kluster drar då ut en nod ur sitt kluster. Med `newrank=true` hittar den rangerna för hela
grafen på en gång, och noderna stannar kvar inuti.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Var en nod som har ett val ska placeras. Med `min` hamnar en nod som ingen kant leder till på
den första rangen. Med `max` hamnar en nod som ingen kant utgår från på den sista.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/rankType/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
