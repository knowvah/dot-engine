---
description: Vyberte tvar uzlu
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tvary uzlů

Uzel je elipsa, dokud neřeknete jinak. Nastavte `shape` jednomu uzlu, nebo všem pomocí
`node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Další tvary mají vlastní stránky: [soubory, databáze a komponenty](./symbol-shapes),
[syntetická biologie](./biology-shapes), [mnohoúhelníky](./polygons),
[záznamy (record)](./records) a [tabulky](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Uzel se zvětšuje, dokud se jeho text nevejde dovnitř obrysu. Tvary se šikmými stranami,
například trojúhelník nebo hvězda, proto vycházejí mnohem větší než obdélník se stejným
textem. Jak to změnit, ukazuje [Velikost uzlů](./node-size).

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Názvy pište přesně tak, jak jsou zde: `Box` není `box`. Pro název, který neexistuje,
dostanete obdélník a varování.

## Obdélníky {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` a `rectangle` jsou tři názvy jednoho tvaru. `square` má stejně dlouhé strany,
takže je tak vysoký, jak široký je jeho text.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Kulaté tvary {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` je jiný název pro `ellipse`. `egg` je dole širší.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Trojúhelníky a kosočtverce {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` v názvu znamená vzhůru nohama. Kosočtverec se často používá pro rozhodnutí.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Čtyři šikmé strany {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Ve vývojových diagramech se rovnoběžník často používá pro vstup a výstup.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Pět až osm stran {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Pro více stran nebo pro nakloněný mnohoúhelník viz [vlastní mnohoúhelníky](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Domy a hvězdy {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Bez obrysu {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` a `none` jsou totéž: jen text s místem kolem, jaké by měl obdélník. `plain`
nemá kolem sebe vůbec žádné místo, takže hrany dosahují až k textu. Použijte ho pro
[tabulky](./html-tables). `underline` nakreslí jednu čáru pod textem.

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

V jednom případě se obrys vrátí: se [`style=filled`](./fills#filled) je pozadím vyplněný
obdélník.

## point {#point}

<KeywordFacts ids="shape:point" />

Malá tečka pro místo, kde se setkávají hrany nebo kde začíná graf. Svůj popisek
nezobrazuje. Chcete-li ji větší, nastavte `width`. Nastavíte-li i `height`, platí menší z
obou hodnot.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Několik obrysů {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagramy stavových automatů používají pro konec dvojitý kruh. Chcete-li dát druhý obrys
jinému tvaru, použijte [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Obrysy s čarami navíc {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Začínají velkým `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/shapes.html), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
