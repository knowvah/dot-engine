---
description: Sijoita otsikko piirroksen yläpuolelle tai nimiö solmun viereen
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nimiöiden paikat

Graafin nimiö on piirroksen alapuolella, klusterin nimiö sen sisällä ylhäällä ja solmun
nimiö sen keskellä. Niitä kaikkia voi siirtää.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Kaarten nimiöistä kerrotaan sivulla [Kaarten nimiöt](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Ylös tai alas: `t` on ylhäällä, `b` alhaalla ja `c` keskellä, mikä on vain solmuilla.
Solmussa se näkyy, kun solmu on tekstiään korkeampi.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Klusteri perii tämän graafilta, jos graafi asettaa sen ensin.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Vasemmalle tai oikealle, graafin ja klusterien nimiöille: `l`, `c` tai `r`. Solmussa se ei
tee mitään. Sitä varten katso [uudet rivit](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Toinen nimiö solmun tai kaaren **vieressä**. Se sijoitetaan asettelun laskemisen jälkeen
sinne, missä on tilaa, joten se ei siirrä mitään. Puolta ei voi valita.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Mitä `xlabel`-nimiölle tehdään, kun tilaa ei ole. Oletuksena se piirretään silti, jonkin
muun päälle. Arvolla `false` se jätetään pois, ja tulee varoitus.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Vaihda `false` arvoksi `true`, niin näet sen.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/labelloc/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
