---
description: Rajzoljon több ezer csúcsot
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: nagy gráfok

Az sfdp úgy működik, mint az fdp, de előbb egy egyszerűbb gráfot rajzol, majd kitölti a
többit. Ettől gyors. A klaszterek kereteit elhagyja.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Nagy gráfokhoz használjon kis csúcsokat, például [`point`](./shapes#point) alakzatot, és ne
adjon címkéket. A számok kis eltérései elforgathatják vagy tükrözhetik a rajzot, ezért más
lehet, mint a Graphvizé.

A [`K`](./fdp#k), az élek hossza, itt is működik.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Mennyire erősen tolják el egymást a távol lévő csúcsok. A nagyobb szám kevésbé széles rajzot
ad.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

A végén még egyszer elmozdítja a csúcsokat, hogy egyenletesebben oszoljanak el. Az értékek
ennek különböző módjai; próbálja ki, melyik néz ki a legjobban.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Az egy középponton lógó csúcsokat egyenletes körbe helyezi köré.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Elforgatja a kész rajzot, fokban, az óramutató járásával ellentétesen. A szöveg álló marad.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Milyen pontosan adja össze a távol lévő csúcsok közötti erőket. A `fast` gyorsabb és kevésbé
pontos, a `none` minden párt számol, és lassú.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Legfeljebb hány egyszerűbb gráfot rajzol előbb. Ha kevés, lassabb.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Azokhoz az élcímkékhez, amelyeket csúcsként rajzol. Egy csúcs akkor számít címkének, ha a
neve `|edgelabel|` kezdetű. A `3` vagy a `4` értékkel a két csúcs közötti középre kerül,
amelyek között áll. Az `1` és a `2` csak odahúzza, és gyakran nem csinál semmit.

Ne használja az `1` vagy a `3` értéket az `overlap=prism` beállítással együtt: a dot-engine
ekkor hibával leáll, a Graphviz pedig összeomlik.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## További információ

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
