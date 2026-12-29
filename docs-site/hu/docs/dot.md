---
description: Hangoljon egy szintekre osztott rajzot
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: szintek

A dot szintekre teszi a csúcsokat, hogy az élek egy irányba mutassanak. Négy lépésben
dolgozik: megkeresi minden csúcs [rangját](./ranks), megkeresi a [sorrendet](./node-order)
minden rangon belül, beállítja a pozíciókat, és megrajzolja az éleket.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Amit először változtatni szeretne, azt ezeken az oldalakon találja: [Irány](./direction),
[Rangok](./ranks), [Távolságok](./spacing) és [Hogyan futnak az élek](./routing). Az alábbi
beállítások azt szabják meg, mennyire igyekezzen a dot. Ritkán van rájuk szükség.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Mennyi ideig keres a dot kevés kereszteződéssel járó sorrendet. A `2` értékkel kétszer olyan
hosszan próbálkozik, kis számmal pedig korán abbahagyja:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

A dot először minden klaszter csúcsait rendezi sorba, majd még egyszer végigmegy az egész
gráfon. A `false` értékkel a második részt kihagyja.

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

A dot kis lépésekben javítja a rangokat és a pozíciókat. Ez adja meg, hány lehetőséget
hasonlít össze minden lépés előtt. Nagyobb szám rövidebb éleket adhat, és tovább tart.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit és nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

A lépések legnagyobb száma a gráf minden csúcsára: `nslimit` a pozíciókhoz, `nslimit1` a
rangokhoz. Alapértelmezésben nincs korlát. Állítson be egyet, ha egy nagyon nagy gráf túl
sokáig tart.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Egy lépés után megáll: `1` a rangok után, `2` a sorrend után, `3` a pozíciók után. Ez
azoknak való, akik látni akarják, hogyan működik a dot. Az `1` és a `2` értékkel minden csúcs
egy ponton van; a `3` értékkel csak az élek hiányoznak.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## További információ

A módszer leírása:
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
