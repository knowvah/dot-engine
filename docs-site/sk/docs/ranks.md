---
description: Umiestnite uzly na tú istú úroveň
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ranky

dot kladie každý uzol na úroveň, ktorá sa volá rank. Hrana vedie zo svojho ranku do
nižšieho. Týmito atribútmi môžete zmeniť, kam uzol príde.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Napíšte ho do [podgrafu](./attributes#syntax-subgraph) s uzlami, pre ktoré platí;
stačí `{ … }`. Na uzle nerobí nič.

- **`same`**: tieto uzly sú v jednom ranku.
- **`min`**, **`max`**: v prvom ranku alebo v poslednom.
- **`source`**, **`sink`**: to isté, ale v ranku, v ktorom nie je žiadny iný uzol.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Ak sú dva z uzlov v rôznych klastroch, nastavte aj [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

S `false` sa hrana nakreslí, ale o rankoch nerozhoduje. Bez neho by tu `c` bol
pod `b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Predvolene dot hľadá ranky každého klastra zvlášť. `rank=same` s uzlami z dvoch klastrov
potom vytiahne uzol z jeho klastra. S `newrank=true` hľadá ranky pre celý graf naraz a
uzly zostanú vnútri.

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

Kam dať uzol, ktorý má na výber. S `min` ide uzol, do ktorého nevedie žiadna hrana, do
prvého ranku. S `max` ide uzol, z ktorého nevychádza žiadna hrana, do posledného.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attr-types/rankType/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
