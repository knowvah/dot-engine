---
description: Kezdjen vagy fejezzen be egy élt egy oldalon vagy mezőnél
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hol érintik az élek a csúcsot

Egy él a csúcs középpontja felé mutat, és a szegélyénél megáll. Vezetheti helyette az egyik
oldalhoz, egy [rekord](./records) mezőjéhez vagy egy
[táblázat](./html-table-looks#table-port) cellájához is.

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port és node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

A helyet a csúcs neve után írja, kettősponttal:

- **`a:e`**, egy oldal: `n`, `e`, `s` és `w` a felső, jobb, alsó és bal oldal, `ne`, `se`,
  `sw` és `nw` pedig a sarkok.
- **`a:x`**, egy mező vagy cella, az ott viselt nevén.
- **`a:x:e`**, egy mező vagy cella egyik oldala.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Még két jel állhat az oldal helyén. A `c` a középpont. A `_` jellel, amely az alapértelmezett,
az él a mező legközelebbi szabad oldalához, illetve a csúcs középpontjához megy.

Egy oldal megtartja a helyét, amikor a rajzot a [`rankdir`](./direction) attribútummal
elforgatja: az `n` mindig a felső. Ha nincs ilyen port, figyelmeztetés jelenik meg, és az él a
csúcshoz megy.

[`splines=ortho`](./routing#splines) esetén az élek nem mennek portokhoz és oldalakhoz.

## headport és tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Ugyanez attribútumként: a `headport` az, ahol az él végződik, a `tailport` az, ahol kezdődik.
Használja őket, ha sok él oldalát akarja egyszerre beállítani.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Csúcs nélkül egy mező és egy oldal így írható: `headport="x:e"`. Ha egy élen mindkettő van, a
`headport` elsőbbséget élvez a név utáni oldallal szemben.

## headclip és tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

A `false` értékkel az él nem vágódik le a szegélynél, hanem a csúcs középpontjáig megy.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Azon a végen, ahol oldalt választott, nem csinál semmit.
