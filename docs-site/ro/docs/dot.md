---
description: Reglați un desen pe niveluri
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: niveluri

dot pune nodurile pe niveluri, astfel încât muchiile să indice în aceeași direcție.
Lucrează în patru pași: găsește [rangul](./ranks) fiecărui nod, găsește
[ordinea](./node-order) în fiecare rang, stabilește pozițiile și desenează muchiile.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Ce veți dori să schimbați mai întâi se află pe aceste pagini: [Direcție](./direction),
[Ranguri](./ranks), [Distanțe](./spacing) și
[Cum merg muchiile](./routing). Setările de mai jos spun cât de mult se străduiește dot.
Rareori aveți nevoie de ele.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Cât timp caută dot o ordine cu puține intersecții. Cu `2` încearcă de două ori mai mult,
iar cu un număr mic se oprește devreme:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot ordonează mai întâi nodurile fiecărui cluster, apoi mai parcurge o dată întregul graf.
Cu `false`, omite a doua parte.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot îmbunătățește rangurile și pozițiile în pași mici. Acesta este numărul de posibilități
pe care le compară înaintea fiecărui pas. Un număr mai mare poate da muchii mai scurte și
durează mai mult.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit și nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Numărul maxim de pași, pentru fiecare nod al grafului: `nslimit` pentru poziții, `nslimit1`
pentru ranguri. Implicit nu există limită. Setați una dacă un graf foarte mare durează prea
mult.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Se oprește după un pas: `1` după ranguri, `2` după ordine, `3` după poziții. Este pentru cei
care vor să vadă cum lucrează dot. Cu `1` și `2`, toate nodurile stau într-un singur loc; cu
`3`, lipsesc doar muchiile.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Citiți mai multe

Metoda este descrisă în
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
