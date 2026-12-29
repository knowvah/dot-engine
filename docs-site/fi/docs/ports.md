---
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
description: Aloita tai päätä kaari sivuun tai kenttään
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Missä kaaret koskettavat solmua

Kaari osoittaa solmun keskipisteeseen ja pysähtyy sen reunaan. Voit ohjata sen sen sijaan
yhdelle sivulle, [tietueen](./records) kenttään tai [taulukon](./html-table-looks#table-port)
soluun.

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port ja node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Kirjoita paikka solmun nimen jälkeen kaksoispisteellä:

- **`a:e`**, sivu: `n`, `e`, `s` ja `w` ovat ylä, oikea, ala ja vasen, ja `ne`, `se`, `sw` ja
  `nw` ovat kulmat.
- **`a:x`**, kenttä tai solu sillä nimellä, joka sillä siellä on.
- **`a:x:e`**, kentän tai solun sivu.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Sivun tilalle käy vielä kaksi merkkiä. `c` on keskipiste. Merkillä `_`, joka on oletus, kaari
menee kentän lähimmälle vapaalle sivulle tai solmun keskipisteeseen.

Sivu pitää paikkansa, kun käännät piirrosta attribuutilla [`rankdir`](./direction): `n` on aina
ylhäällä. Jos sellaista porttia ei ole, tulee varoitus, ja kaari menee solmuun.

Kun [`splines=ortho`](./routing#splines), kaaret eivät mene portteihin eivätkä sivuille.

## headport ja tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Sama attribuutteina: `headport` on se, mihin kaari päättyy, ja `tailport` se, mistä se alkaa.
Käytä niitä asettaaksesi sivun monelle kaarelle kerralla.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Ilman solmua kenttä ja sivu ovat `headport="x:e"`. Jos kaarella on molemmat, `headport` voittaa
nimen jälkeisen sivun.

## headclip ja tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Arvolla `false` kaarta ei katkaista reunaan, vaan se jatkuu solmun keskipisteeseen.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Se ei tee mitään päässä, jossa olet valinnut sivun.
