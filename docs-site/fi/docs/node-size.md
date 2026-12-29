---
description: Tee solmuista suurempia, pienempiä tai kaikista samankokoisia
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Solmujen koko

Solmu on niin suuri kuin sen teksti vaatii, mutta ei pienempi kuin `width` ja `height`. Jos
haluat kaikista solmuista samankokoisia, aseta nämä niin suuriksi, että jokainen teksti
mahtuu.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Koot ovat **tuumina**, ja tuuma on 72 pistettä. Tämä pätee solmuihin; jotkin klusterien
asetukset käyttävät pisteitä.

## width ja height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Pienin tila, jonka solmu vie. Se kasvaa silti, kun sen teksti vaatii enemmän. Jos haluat
pienen solmun, pienennä myös teksti tai jätä se pois merkinnällä `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Ympyrä, neliö ja muut säännölliset muodot käyttävät näistä kahdesta suurempaa molempiin
suuntiin.

Klusterissa niillä on merkitystä vain fdp:ssä ja vain, kun klusterissa ei ole mitään.
Silloin ne ovat pisteinä.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Arvolla `true` solmu on täsmälleen asettamasi kokoinen, vaikka teksti ei mahtuisi. Silloin
teksti työntyy ulos, ja saat varoituksen.

Asetuksella `fixedsize=shape` myös ääriviiva on täsmälleen sen kokoinen, mutta asettelu jättää
tilaa tekstille. Käytä sitä pieniin
symboleihin, joilla on pitkät nimet. Varoitusta ei tule.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Tila tekstin ja ääriviivan välissä. Yksi luku koskee kaikkia sivuja. Kun lukuja on kaksi,
kuten `"0.5,0.1"`, ensimmäinen on vasemmalle ja oikealle ja toinen ylös ja alas.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Pienempi marginaali näkyy vain, jos `width` ja `height` sallivat sen, ja siksi `c`
asettaa `width=0`.

Muualla se tarkoittaa jotain muuta ja käyttää muita yksiköitä:

- **Klusterissa:** tila sen solmujen ja reunan välissä, pisteinä. Vain dot ja fdp käyttävät
  sitä, ja vain ensimmäinen luku merkitsee.
- **Graafissa:** tyhjä tila piirroksen ympärillä, tuumina.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/fixedsize/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
