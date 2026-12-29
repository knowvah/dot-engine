---
sourceHash: 060b27abafc9f21a8db0adc96fc9f7ef2e426e69fffb956a1ddfe71656e727d5
description: Piirrä tuhansia solmuja
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: suuret graafit

sfdp toimii kuten fdp, mutta se piirtää ensin yksinkertaisemman graafin ja täydentää sitten
loput. Se tekee siitä nopean. Se jättää klusterien kehykset pois.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Käytä suurissa graafeissa pieniä solmuja, kuten muotoa [`point`](./shapes#point), äläkä
nimiöitä. Pienet erot luvuissa voivat kääntää tai peilata piirroksen, joten se voi näyttää
erilaiselta kuin Graphvizin piirros.

[`K`](./fdp#k), kaarten pituus, toimii tässäkin.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Kuinka voimakkaasti kaukana toisistaan olevat solmut työntävät toisiaan pois. Suurempi luku
tekee piirroksesta vähemmän leveän.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Siirtää solmuja lopuksi vielä kerran, jotta ne levittyisivät tasaisemmin. Arvot ovat eri
tapoja tehdä se; kokeile, mikä näyttää parhaalta.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Sijoittaa yhdessä keskipisteessä riippuvat solmut tasaiselle ympyrälle sen ympärille.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Kääntää valmista piirrosta, asteina vastapäivään. Teksti pysyy pystyssä.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Kuinka tarkasti se laskee yhteen kaukana toisistaan olevien solmujen väliset voimat. `fast` on
nopeampi ja epätarkempi, `none` laskee jokaisen parin ja on hidas.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Montako yksinkertaisempaa graafia se piirtää ensin, enintään. Jos niitä on vähän, se on
hitaampi.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Kaarten nimiöille, jotka piirrät solmuina. Solmu lasketaan nimiöksi, jos sen nimi alkaa
merkkijonolla `|edgelabel|`. Arvolla `3` tai `4` se menee niiden kahden solmun puoliväliin,
joiden välissä se on. `1` ja `2` vain vetävät sitä sinne eivätkä usein tee mitään.

dot-enginessä `1` ja `3` pysähtyvät virheeseen, jos asetat myös `overlap=prism`. Graphviz
kaatuu.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Lue lisää

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
