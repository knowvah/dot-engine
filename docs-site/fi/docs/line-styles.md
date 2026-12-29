---
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
description: Piirrä viivat katkoviivoina, paksuina tai ei lainkaan
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Viivat ja kulmat

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Miltä viivat ja sisus näyttävät. Jos haluat useamman kuin yhden tyylin, kirjoita pilkuilla
erotettu luettelo lainausmerkkeihin.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Uusi luettelo korvaa vanhan. Lauseen `node [style=filled]` jälkeen
  `a [style=bold]` on paksu mutta ei täytetty.
- Graafissa tyyli koskee sen klustereita, ei solmuja eikä kaaria.
- Sanasta, jota se ei tunne, tulee varoitus.

Sanat, jotka täyttävät muodon, ovat sivulla [Täytöt ja liukuvärit](./fills#filled).

## solid, dashed ja dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` on oletus. Tarvitset sitä vain toisen tyylin kumoamiseen.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

Sama kuin `penwidth=2`. Se ei muuta tekstiä; katso sitä varten
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Viivojen paksuus pisteinä. Arvolla `0` selain ei piirrä viivaa. Se menee tyylien `bold` ja
`setlinewidth` edelle.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis ja invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Ei piirretä, mutta sen paikka jää tyhjäksi. Näkymätön kaari vaikuttaa silti
[tasoihin](./ranks), joten sellaisella voit sijoittaa solmun toisen alapuolelle.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Kirjoita kaarelle `invis`: arvolla `invisible` nuolenkärki jää, myös Graphvizissä. Klusterilla
vain kehys katoaa; sen solmut jäävät.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Pyöreät kulmat, solmuille, joilla on kulmia, ja klustereille.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Kulmallisille kaarille käytä attribuuttia [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Lyhyt viiva jokaisen kulman poikki. Vain solmuille.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Kaari, joka ohenee alusta loppuun. `penwidth` on leveys alussa.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Kun `dir=back`, paksu pää on kärjessä. Kun `dir=both` tai `none`, se on paksu keskeltä.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Vanha tapa kirjoittaa [`penwidth`](#penwidth), osana tyyliä. Se tarvitsee lainausmerkit.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
