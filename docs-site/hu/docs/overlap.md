---
description: Ne takarják egymást a csúcsok
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Átfedések megszüntetése

A neato, a circo és a twopi nem bánja, ha a csúcsok eltakarják egymást. Ennek oka többnyire a
nagy címke. Az `overlap=false` széttolja a csúcsokat.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- A **`true`** ott hagyja a csúcsokat, ahol vannak.
- A **`false`** vagy a **`prism`** széttolja őket, és megtartja a rajz alakját. A legtöbb
  gráfhoz a legjobb választás.
- A **`scale`** minden távolságot addig növel, amíg semmi sem fed át. A **`scalexy`** ezt
  külön teszi a szélességgel és a magassággal.
- A **`compress`** olyan kicsire veszi a rajzot, amilyenre átfedés nélkül lehet.
- A **`vpsc`** és az **`ortho`** csak annyira mozdítja el a csúcsokat, amennyire szükséges,
  oldalra vagy fel és le.
- A **`voronoi`** minden csúcsnak saját területet ad. Gyors, de elveszti az alakot.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

A dot motornak nincs rá szüksége, és figyelmen kívül hagyja. Az ismeretlen szó
figyelmeztetést ad, és `false` értéknek számít.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Mennyi helyet hagyjon minden csúcs körül az átfedések megszüntetésekor. Írjon egy `+` jelet
és egy pontokban megadott számot. Két szám, mint a `"+20,5"` értékben, az oldalakra, illetve
a felső és alsó részre vonatkozik.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

A `+` nélkül a szám azt adja meg, mennyivel nagyobbak lesznek a csúcsok: a `0.5` a méretük
felét adja hozzá. `overlap=false` mellett a `+` nélküli szám hatástalan.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

A hely egy csúcs és a körülötte haladó élek között, ugyanúgy írva, mint a `sep`. Legyen
kisebb a `sep` értékénél, különben az élek nem találnak átjutást. A
[`splines`](./routing#splines) attribútum kell hozzá.

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Megszorozza a távolságokat, az átfedések megszüntetése előtt. A csúcsok mérete megmarad. Két
szám, mint a `"2,1"` értékben, a szélességre és a magasságra vonatkozik.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

A `prism` módszerhez, amely először átméretezi a rajzot, majd megszünteti az átfedéseket. A
nulla feletti szám maga a méretezési tényező. A nulla alatti a csúcsok átlagos méretével
szorzódik. A `0` értékkel semmi sem méreteződik, ami tömörebb eredményt ad.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

A `prism` után a rajz olyan kicsi lesz, amilyen csak lehet. A `false` ezt kihagyja.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

A `voronoi` módszerhez: mennyit nő a rajz körüli terület minden lépésben. A `0.05` öt
százalék.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attrs/overlap/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
