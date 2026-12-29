---
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
description: Írjon gráfot, és ismerje meg, mi van egy DOT-fájlban
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Gráfok, csúcsok és élek

Egy DOT-fájl egyetlen gráfot ír le. Ön megnevezi a csúcsokat, és megmondja, melyek vannak
összekötve. Az elrendezésmotor dönti el, mi hova kerül.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Egy csúcsot nem kell bejelenteni, mielőtt használná: attól fogva létezik, hogy megnevezi. A
sortöréseknek és a szóközöknek nincs jelentésük, ahogy az utasítás végén álló pontosvesszőnek
sem.

## Irányított vagy irányítatlan {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Minden fájl a két szó egyikével kezdődik. A `digraph` éleinek irányuk van, `->` jellel írjuk
őket, és nyílhegyet kapnak. A `graph` éleinek nincs irányuk, és `--` jellel írjuk őket.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

A kettő nem keverhető: a `->` egy `graph` belsejében hiba, és a `--` is az egy `digraph`
belsejében.

A gráfnak nevet is adhat, például így: `digraph family { … }`. A név nem látszik a rajzon. Ezek
a szavak nagybetűvel is, kisbetűvel is írhatók. A csúcsok nevei nem: az `a` és az `A` két csúcs.

## Csúcsok {#syntax-node}

<KeywordFacts ids="syntax:node" />

Egy magában álló név csúcs. A név egyben a szövege is, hacsak nem ad neki [címkét](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Ha egy csúcsot újra megnevez, nem jön létre még egy. Ugyanaz a csúcs, és hozzáadhat valamit.

A `node`, `edge`, `graph`, `digraph`, `subgraph` és `strict` szavaknak saját jelentésük van. Ha
valamelyiket névként akarja használni,
[tegye idézőjelbe](./names#syntax-quoted-string).

## Több csúcs egyszerre {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Ha vesszőket tesz közéjük, az utánuk következő attribútumok mindegyik csúcsra vonatkoznak. A
Graphviz dokumentációja ezt nem említi.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Élek {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Az él két csúcsot köt össze. Ha kétszer írja le, kétszer rajzolódik ki; a `strict` ezt
megakadályozza. Az él ugyanabban a csúcsban is kezdődhet és végződhet.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Élláncok {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Egy csúcssor, amelyben minden két csúcs között műveleti jel áll, egyetlen utasításban hozza
létre az összes élt. A végén álló attribútumok a lánc minden élére vonatkoznak.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Csoportok {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

A kapcsos zárójelek a bennük lévő összes csúcsot jelentik. Egy csoportból egy csoportba vezető
él az egyik minden csúcsát összeköti a másik minden csúcsával.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Két csúcs között irányonként egy élt enged meg. Ha az élt újra leírja, az attribútumai a már
meglévő élre kerülnek. Ez akkor segít, ha a fájlt egy program írja, és ismételheti önmagát.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Üres gráf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Olyan gráf is megengedett, amelyben nincs semmi. A rajz is üres. A kezdéshez írjon egy nevet a
kapcsos zárójelek közé.

```dot sample
graph {
}
```

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/doc/info/lang.html)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
