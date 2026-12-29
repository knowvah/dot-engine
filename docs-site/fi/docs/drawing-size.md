---
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
description: Sovita piirros tilaan
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Piirroksen koko

Piirros on niin suuri kuin asettelu vaatii. Verkkosivulla on usein helpointa jättää se
sellaiseksi ja asettaa SVG:n koko CSS:ssä: SVG:tä voi skaalata.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Suurin leveys ja korkeus, tuumina. Suurempi piirros pienennetään kokonaisuutena teksteineen.
Yksi luku koskee molempia.

Pienempi piirros pysyy ennallaan, ellei lopussa ole `!`. Silloin se kasvaa, kunnes toinen
näistä kahdesta saavutetaan:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Korkeus jaettuna leveydellä. Luku siirtää solmuja erilleen, kunnes piirroksella on tämä
muoto. Itse solmut eivät kasva.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

On myös joitakin sanoja, jotka tarvitsevat [`size`](#size)-arvon:

- **`fill`** siirtää solmuja erilleen, kunnes piirroksella on `size`-arvon muoto.
- **`expand`** tekee näin vain, jos piirros on pienempi kuin `size`, ja täyttää sen. dotissa
  dot-engine ei vielä tee tätä; Graphviz tekee.
- **`compress`** ja **`auto`** ovat piirroksille, jotka ovat suurempia kuin `size`, ja ne
  muuttavat harvoin mitään.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Näyttää vain osan piirroksesta. Arvo on `"width,height,zoom,centre"`. Leveys ja korkeus ovat
tuloksen mitat pisteinä. Keskipiste on solmun nimi puolilainausmerkeissä tai kaksi lukua. Ilman
kahta viimeistä zoomausta ei ole, ja keskipiste on piirroksen keskipiste.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi ja resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Kaksi nimeä yhdelle asialle: montako pikseliä tuumassa on. Arvolla `144` SVG on kaksi kertaa
niin suuri. Jos asetat molemmat, `dpi` ratkaisee.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Pyöristää jokaisen solmun leveyden ja korkeuden ylöspäin tämän luvun monikertaan, tuumina.
Solmut, joiden nimiöt ovat suunnilleen yhtä pitkiä, ovat silloin samankokoisia.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/ratio/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
