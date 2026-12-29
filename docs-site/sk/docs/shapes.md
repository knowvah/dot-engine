---
description: Vyberte tvar uzla
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tvary uzlov

Uzol je elipsa, kým nepoviete inak. Nastavte `shape` jednému uzlu alebo všetkým pomocou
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

Ďalšie tvary majú vlastné stránky:
[súbory, databázy a komponenty](./symbol-shapes),
[syntetická biológia](./biology-shapes), [mnohouholníky](./polygons),
[záznamy (record)](./records) a [tabuľky](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Uzol sa zväčšuje, kým sa jeho text nezmestí dovnútra obrysu. Preto sú tvary so šikmými stranami,
ako trojuholník alebo hviezda, oveľa väčšie než obdĺžnik s rovnakým textom. Ako to zmeniť,
ukazuje stránka [Veľkosť uzlov](./node-size).

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Názvy píšte presne tak, ako sú tu: `Box` nie je `box`. Pri názve, ktorý neexistuje, dostanete
obdĺžnik a varovanie.

## Obdĺžniky {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` a `rectangle` sú tri názvy pre jeden tvar. `square` má rovnako dlhé strany, takže
je taký vysoký, aký široký je jeho text.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Okrúhle tvary {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` je iný názov pre `ellipse`. `egg` je dolu širší.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Trojuholníky a kosoštvorce {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` v názve znamená hore nohami. Kosoštvorec sa často používa pre rozhodnutie.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Štyri šikmé strany {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Vo vývojových diagramoch sa rovnobežník často používa pre vstup a výstup.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Päť až osem strán {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Ak chcete viac strán alebo mnohouholník, ktorý sa nakláňa, pozrite si
[vlastné mnohouholníky](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Domčeky a hviezdy {#house}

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

`plaintext` a `none` sú to isté: iba text s miestom okolo, aké by mal obdĺžnik. `plain` nemá
okolo textu žiadne miesto, takže hrany siahajú až po text. Použite ho pre
[tabuľky](./html-tables). `underline` kreslí jednu čiaru pod textom.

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

Obrys sa vráti v jednom prípade: so [`style=filled`](./fills#filled) je pozadím vyplnený
obdĺžnik.

## point {#point}

<KeywordFacts ids="shape:point" />

Malá bodka pre miesto, kde sa stretávajú hrany alebo sa začína graf. Svoj popisok nezobrazuje.
Zväčšíte ju nastavením `width`. Ak nastavíte aj `height`, platí menšia z tých dvoch hodnôt.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Viacero obrysov {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagramy stavových automatov používajú pre koniec dvojitý kruh. Ak chcete dať druhý obrys inému
tvaru, použite [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Obrysy s čiarami navyše {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Začínajú sa veľkým `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/shapes.html), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
