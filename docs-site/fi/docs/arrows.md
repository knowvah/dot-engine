---
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
description: Valitse kaaren päät
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nuolenkärjet

`digraph`-graafissa jokainen kaari päättyy nuoleen. Voit valita sen muodon ja koon ja lisätä
nuolen myös toiseen päähän.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Kummissa päissä on nuoli. Se muuttaa vain piirrosta: lauseessa `a -> b` solmu `a` on edelleen
solmun `b` yläpuolella.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Suuntaamattomassa `graph`-graafissa ei ole nuolia, ennen kuin asetat attribuutin `dir`.

## arrowhead ja arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Muoto kaaren lopussa ja alussa. `arrowtail` näkyy vain, kun `dir=both` tai `dir=back`: tämä on
tavallinen syy siihen, että se ei näytä tekevän mitään.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Nimet kirjoitetaan pienin kirjaimin. Nimelle, jota se ei tunne, dot-engine piirtää tavallisen
nuolen. Graphviz ei piirrä nuolta lainkaan ja kirjoittaa varoituksen.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Tekee nuolista suurempia tai pienempiä: `2` on kaksi kertaa niin suuri. Ne myös kasvavat
paksun viivan myötä.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Kolmiot {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Tavallinen nuoli ja sama toisin päin. `empty` ja `invempty` ovat vanhempia nimiä muodoille
`onormal` ja `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Suorakulmiot, täplät ja viivat {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Kärjet ja käyrät {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` on vanhempi nimi muodolle `vee`. `crow` on merkki, joka tarkoittaa tietokannan
kaaviossa ”monta”.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Ei nuolta {#none}

<KeywordFacts ids="arrow:none" />

Viiva jatkuu solmuun asti. [Sarjan](#multiple) sisällä `none` on lyhyt pätkä pelkkää viivaa.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Ontot ja puolikkaat muodot {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Kirjaimet nimen edessä:

- `o` jättää muodon ontoksi. Muodoille `normal`, `inv`, `box`, `diamond` ja `dot`.
- `l` piirtää vain vasemman puoliskon, `r` vain oikean, kaaren suunnassa katsottuna. Kaikille
  muodoille paitsi `dot`.

Voit käyttää molempia: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Kirjoita niiden jälkeen aina muoto. Pelkkä kirjain tarkoittaa Graphvizissä tavallista nuolta,
mutta dot-engine ohittaa sen.

## Vanhemmat kirjaimet {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` on sama kuin `o`, ja `half` sama kuin `l`. Saatat nähdä niitä vanhoissa tiedostoissa,
muodossa `ediamond` ja `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Useita muotoja {#multiple}

<KeywordFacts ids="arrow:multiple" />

Kirjoita enintään neljä nimeä peräkkäin. Ensimmäinen on solmun viereinen.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/arrows.html), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
