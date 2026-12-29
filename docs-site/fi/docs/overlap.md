---
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
description: Estä solmuja peittämästä toisiaan
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Päällekkäisyyksien poistaminen

neatoa, circoa ja twopia ei haittaa, jos solmut peittävät toisensa. Suuret nimiöt ovat
tavallisin syy. `overlap=false` siirtää solmut erilleen.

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

- **`true`** jättää solmut paikoilleen.
- **`false`** tai **`prism`** siirtää ne erilleen ja säilyttää piirroksen muodon. Paras
  valinta useimmille graafeille.
- **`scale`** suurentaa kaikkia etäisyyksiä, kunnes mikään ei mene päällekkäin. **`scalexy`**
  tekee sen erikseen leveydelle ja korkeudelle.
- **`compress`** tekee piirroksesta niin pienen kuin se voi olla ilman päällekkäisyyksiä.
- **`vpsc`** ja **`ortho`** siirtävät solmuja niin vähän kuin tarpeen, sivusuunnassa tai ylös
  ja alas.
- **`voronoi`** antaa jokaiselle solmulle oman alueen. Nopea, mutta muoto katoaa.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot ei tarvitse sitä ja ohittaa sen. Tuntematon sana antaa varoituksen ja tulkitaan arvoksi
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Kuinka paljon tilaa kunkin solmun ympärille jätetään, kun päällekkäisyydet poistetaan.
Kirjoita `+` ja pisteiden määrä. Kahdesta luvusta, kuten `"+20,5"`, ensimmäinen koskee sivuja
ja toinen ylä- ja alapuolta.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Ilman merkkiä `+` luku kertoo, paljonko solmuja suurennetaan: `0.5` lisää puolet niiden
koosta. Asetuksella `overlap=false` luku ilman merkkiä `+` ei tee mitään.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Solmun ja sen kiertävien kaarten välinen tila, kirjoitetaan kuten `sep`. Pidä se pienempänä
kuin `sep`, tai kaaret eivät löydä tietä läpi. Se tarvitsee attribuutin
[`splines`](./routing#splines).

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

Kertoo etäisyydet ennen kuin päällekkäisyydet poistetaan. Solmut säilyttävät kokonsa. Kahdesta
luvusta, kuten `"2,1"`, ensimmäinen koskee leveyttä ja toinen korkeutta.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Arvolle `prism`, joka ensin skaalaa piirroksen ja poistaa sitten päällekkäisyydet. Nollaa
suurempi luku on itse mittakaava. Nollaa pienempi luku kerrotaan solmun keskimääräisellä
koolla. Arvolla `0` mitään ei skaalata, mikä antaa tiiviimmän tuloksen.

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

`prism`-vaiheen jälkeen piirros tehdään niin pieneksi kuin se voi olla. `false` jättää sen
pois.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Arvolle `voronoi`: kuinka paljon piirrosta ympäröivä alue kasvaa joka askeleella. `0.05` on
viisi prosenttia.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/overlap/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
