---
description: Piirrä monikulmio, jolla ei ole nimeä
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Omat monikulmiot

Jos yksikään [nimetyistä muodoista](./shapes) ei kelpaa, aseta `shape=polygon` ja kerro,
montako sivua haluat. Voit myös kallistaa sitä, kaventaa toista päätä tai kääntää sitä.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Kolme näistä asetuksista, `sides`, `skew` ja `distortion`, toimii **vain**, kun on asetettu
`shape=polygon`. Muut toimivat useimpien muotojen kanssa.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Sivujen määrä. Arvoilla `0`, `1` tai `2` saat ellipsin.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Kallistaa monikulmiota: oikealle positiivisella luvulla, vasemmalle negatiivisella.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Tekee toisesta päästä toista leveämmän: yläpäästä positiivisella luvulla, alapäästä
negatiivisella.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Kääntää solmua asteina vastapäivään. Teksti pysyy vaakasuorassa. Se ei tee mitään muodoille
`star`, `cylinder`, `plaintext` eikä tietueille, ei myöskään ympyrälle eikä ellipsille.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

**Graafissa** sama nimi tekee jotain muuta: `orientation=landscape` kääntää koko piirrosta
90 astetta. Niin tekee mikä tahansa arvo, joka alkaa `l`-kirjaimella.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Tekee kaikista sivuista yhtä pitkät. Solmusta tulee yhtä korkea kuin se on leveä.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Kun on asetettu `regular=true`, suorakulmio on neliö ja ellipsi on ympyrä.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Ääriviivojen määrä. `0` poistaa ääriviivan.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Klusterilla voi olla yksi ääriviiva tai ei yhtään; suurempikin luku piirtää yhden.
Tietueilla on aina yksi.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/shapes.html), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
