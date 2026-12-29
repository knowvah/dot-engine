---
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
description: Válasszon alakzatot egy csúcsnak
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Csúcsok alakzatai

A csúcs ellipszis, amíg mást nem mond. A `shape` attribútumot beállíthatja egyetlen csúcson,
vagy mindegyiken a `node [shape=box]` utasítással.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

További alakzatok külön oldalakon találhatók:
[fájlok, adatbázisok és komponensek](./symbol-shapes),
[szintetikus biológia](./biology-shapes), [sokszögek](./polygons),
[rekordok](./records) és [táblázatok](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

A csúcs addig nő, amíg a szövege el nem fér a körvonalon belül. Ezért a ferde oldalú alakzatok,
például a háromszög vagy a csillag, sokkal nagyobbak lesznek, mint egy ugyanolyan szövegű
téglalap. Azt, hogy ezen hogyan változtathat, a [Csúcsok mérete](./node-size) oldal mutatja meg.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

A neveket pontosan úgy írja, ahogyan itt szerepelnek: a `Box` nem `box`. Nem létező név esetén
téglalapot és figyelmeztetést kap.

## Téglalapok {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

A `box`, a `rect` és a `rectangle` ugyanannak az alakzatnak három neve. A `square` oldalai
egyenlő hosszúak, ezért olyan magas lesz, amilyen széles a szövege.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Kerek alakzatok {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

Az `oval` az `ellipse` másik neve. Az `egg` alul szélesebb.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Háromszögek és rombuszok {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

Az `inv` a névben fejjel lefelé fordítást jelent. A rombuszt gyakran döntés jelölésére
használják.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Négy ferde oldal {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

A folyamatábrákon a paralelogrammát gyakran a bemenet és a kimenet jelölésére használják.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Öt-nyolc oldal {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Több oldalhoz vagy megdőlő sokszöghöz lásd: [Saját sokszögek](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Házak és csillagok {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Körvonal nélkül {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

A `plaintext` és a `none` ugyanaz: csak a szöveg, körülötte akkora hellyel, amekkora egy
téglalapnál lenne. A `plain` körül egyáltalán nincs hely, így az élek egészen a szövegig érnek.
Használja [táblázatokhoz](./html-tables). Az `underline` egy vonalat rajzol alulra.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

A körvonal egy esetben visszatér: [`style=filled`](./fills#filled) mellett a háttér egy kitöltött
téglalap.

## point {#point}

<KeywordFacts ids="shape:point" />

Kis pont olyan helyre, ahol élek találkoznak, vagy ahol egy gráf kezdődik. Nem mutatja a
címkéjét. A `width` beállításával nagyobbra veheti. Ha a `height` értéket is beállítja, a kettő
közül a kisebb számít.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Több körvonal {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Az állapotgépek ábráin a végállapotot kettős kör jelöli. Ha más alakzatnak akar második
körvonalat adni, használja a [`peripheries`](./polygons#peripheries) attribútumot.

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Körvonalak további vonalakkal {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Ezek nagy `M` betűvel kezdődnek.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/doc/info/shapes.html)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
