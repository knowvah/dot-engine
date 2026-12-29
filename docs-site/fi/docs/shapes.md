---
description: Valitse solmun muoto
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Solmujen muodot

Solmu on ellipsi, kunnes määräät toisin. Aseta `shape` yhdelle solmulle tai kaikille
merkinnällä `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Lisää muotoja on omilla sivuillaan:
[tiedostot, tietokannat ja komponentit](./symbol-shapes),
[synteettinen biologia](./biology-shapes), [monikulmiot](./polygons),
[tietueet](./records) ja [taulukot](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Solmu kasvaa, kunnes sen teksti mahtuu ääriviivan sisään. Siksi vinosivuiset muodot, kuten
kolmio tai tähti, tulevat paljon suuremmiksi kuin suorakulmio, jossa on sama teksti.
[Solmujen koko](./node-size) näyttää, miten tätä muutetaan.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Kirjoita nimet täsmälleen niin kuin ne ovat tässä: `Box` ei ole `box`. Jos nimeä ei ole
olemassa, saat suorakulmion ja varoituksen.

## Suorakulmiot {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` ja `rectangle` ovat saman muodon kolme nimeä. `square`-muodon sivut ovat
yhtä pitkät, joten siitä tulee yhtä korkea kuin sen teksti on leveä.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Pyöreät muodot {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` on toinen nimi muodolle `ellipse`. `egg` on alhaalta leveämpi.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Kolmiot ja vinoneliöt {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` nimessä tarkoittaa ylösalaisin. Vinoneliötä käytetään usein päätökselle.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Neljä vinoa sivua {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Vuokaavioissa suunnikasta käytetään usein syötteelle ja tulosteelle.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Viidestä kahdeksaan sivua {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Jos tarvitset enemmän sivuja tai kallistuvan monikulmion, katso
[omat monikulmiot](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Talot ja tähdet {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Ei ääriviivaa {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` ja `none` ovat sama: pelkkä teksti ja sen ympärillä se tila, joka
suorakulmiossa olisi. `plain` ei jätä ympärille tilaa lainkaan, joten kaaret tulevat aivan
tekstiin asti. Käytä sitä [taulukoihin](./html-tables). `underline` piirtää yhden viivan
alapuolelle.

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

Ääriviiva palaa yhdessä tapauksessa: kun käytössä on [`style=filled`](./fills#filled),
tausta on täytetty suorakulmio.

## point {#point}

<KeywordFacts ids="shape:point" />

Pieni täplä paikkaan, jossa kaaret kohtaavat tai graafi alkaa. Se ei näytä nimiötään. Aseta
`width`, jos haluat siitä suuremman. Jos asetat myös `height`-attribuutin, näistä kahdesta
pienempi ratkaisee.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Useita ääriviivoja {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Tilakoneiden kaavioissa lopputilaa merkitään kaksoisympyrällä. Jos haluat toisen ääriviivan
muulle muodolle, käytä attribuuttia [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Ääriviivat, joissa on lisäviivoja {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Nämä alkavat isolla `M`-kirjaimella.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/shapes.html), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
