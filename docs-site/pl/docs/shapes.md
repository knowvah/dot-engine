---
description: Wybierz kształt węzła
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kształty węzłów

Węzeł jest elipsą, dopóki nie zdecydujesz inaczej. Ustaw `shape` na jednym węźle albo na
wszystkich za pomocą `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Kolejne kształty mają osobne strony:
[pliki, bazy danych i komponenty](./symbol-shapes),
[biologia syntetyczna](./biology-shapes), [wielokąty](./polygons),
[rekordy](./records) i [tabele](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Węzeł rośnie, aż jego tekst zmieści się wewnątrz obrysu. Dlatego kształty o skośnych
bokach, takie jak trójkąt czy gwiazda, robią się znacznie większe niż prostokąt z tym samym
tekstem. [Rozmiar węzłów](./node-size) pokazuje, jak to zmienić.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Pisz nazwy dokładnie tak, jak tutaj: `Box` to nie `box`. Dla nazwy, która nie istnieje,
dostaniesz prostokąt i ostrzeżenie.

## Prostokąty {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` i `rectangle` to trzy nazwy jednego kształtu. `square` ma boki równej
długości, więc jest tak wysoki, jak szeroki jest jego tekst.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Kształty okrągłe {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` to inna nazwa `ellipse`. `egg` jest szerszy u dołu.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Trójkąty i romby {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` w nazwie oznacza do góry nogami. Romb często oznacza decyzję.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Cztery skośne boki {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

W schematach blokowych równoległobok często oznacza wejście i wyjście.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Od pięciu do ośmiu boków {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Więcej boków albo pochylony wielokąt opisują [własne wielokąty](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Domki i gwiazdy {#house}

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

`plaintext` i `none` to to samo: sam tekst, z takim miejscem wokół, jakie miałby prostokąt.
`plain` nie ma wokół siebie żadnego miejsca, więc krawędzie dochodzą do samego tekstu.
Używaj go do [tabel](./html-tables). `underline` rysuje jedną linię pod spodem.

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

Obrys wraca w jednym przypadku: przy [`style=filled`](./fills#filled) tłem jest wypełniony
prostokąt.

## point {#point}

<KeywordFacts ids="shape:point" />

Mała kropka, w miejsce, w którym spotykają się krawędzie albo zaczyna się graf. Nie
pokazuje swojej etykiety. Aby ją powiększyć, ustaw `width`. Jeśli ustawisz też `height`,
liczy się mniejsza z tych dwóch wartości.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Kilka obrysów {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagramy automatów stanów oznaczają koniec podwójnym okręgiem. Aby dać innemu kształtowi
drugi obrys, użyj [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Obrysy z dodatkowymi liniami {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Te zaczynają się od wielkiego `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/shapes.html),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
