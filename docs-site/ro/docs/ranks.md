---
description: Puneți noduri pe același nivel
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ranguri

dot pune fiecare nod pe un nivel, numit rang. O muchie duce de la rangul ei la unul mai jos.
Cu aceste atribute puteți schimba locul în care ajunge un nod.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Scrieți-l într-un [subgraf](./attributes#syntax-subgraph) cu nodurile pentru care este
destinat; `{ … }` este suficient. Pe un nod nu face nimic.

- **`same`**: aceste noduri sunt pe un singur rang.
- **`min`**, **`max`**: pe primul rang sau pe ultimul.
- **`source`**, **`sink`**: la fel, dar pe un rang pe care nu se află niciun alt nod.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Dacă două dintre noduri sunt în clustere diferite, setați și [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Cu `false`, muchia este desenată, dar nu hotărăște rangurile. Fără el, `c` ar fi aici sub
`b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Implicit, dot găsește rangurile fiecărui cluster separat. Un `rank=same` cu noduri din două
clustere scoate atunci un nod din clusterul lui. Cu `newrank=true`, găsește rangurile pentru
întregul graf deodată, iar nodurile rămân înăuntru.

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

Unde să fie pus un nod care are de ales. Cu `min`, un nod către care nu duce nicio muchie
ajunge pe primul rang. Cu `max`, un nod de la care nu pornește nicio muchie ajunge pe
ultimul.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attr-types/rankType/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
