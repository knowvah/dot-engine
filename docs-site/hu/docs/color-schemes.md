---
description: Használjon egymáshoz illő színeket
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Színsémák

A színséma egymáshoz illőnek választott színek halmaza. Kiválaszt egy sémát, és nevek helyett
számokat használ.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Ezek a ColorBrewer térképekhez készült sémái. A név két részből áll: a családéból, és abból,
hány színt szeretne. A legkevesebb 3; a legtöbb 8, 9, 11 vagy 12, ez a családtól függ. Így a
`blues3` három kéket, a `blues9` pedig kilencet tartalmaz. Azt a legkisebbet válassza, amelyben
elég van: annak a színeit a legkönnyebb megkülönböztetni.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Egy csúcs, él, klaszter vagy a gráf összes színének sémája. Ott állítsa be, ahol a számokat
használja: a gráfon beállítva a csúcsokra és az élekre nem vonatkozik.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

A `/reds5/2` egy színt vesz egy másik sémából. Az olyan nevek, mint a `red`, a számok mellett
is működnek. Az a szám, amely nincs meg a sémában, feketét és figyelmeztetést ad.

## Egy szín, világostól sötétig {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Mennyiségekhez: minél sötétebb, annál több.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## Két vagy három szín, világostól sötétig {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Szintén mennyiségekhez. A betűk a színeket jelölik: a `bugn` kékből zöldbe megy, az `ylorrd`
sárgából narancson át vörösbe.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### Még több ilyen {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## Egyik színből a másikba {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Olyan értékekhez, amelyeknek van közepük, például a szokásosnál „kevesebb” és „több”: középen
világos, mindkét végén sötét.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### Még több ilyen {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## Különböző dolgok {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Sorrend nélküli csoportokhoz. A `paired` sémában a színek párban jönnek, egy világos és egy
sötét.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### Még több ilyen {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

Ez a termék a Cynthia Brewer által kidolgozott színspecifikációkat és terveket tartalmaz
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower és The
Pennsylvania State University.
