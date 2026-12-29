---
description: Kirjoita solmun, kaaren tai graafin teksti
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nimiöt

Nimiö on teksti, jonka näet. Solmu näyttää nimensä, kunnes annat sille nimiön. Kaarilla,
klustereilla ja graafilla ei ole omaa nimiötä.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Niinpä solmuilla voi olla lyhyet nimet, jotka on helppo kirjoittaa, ja pitkät nimiöt.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Tekstillä on kaksi muotoa. Lainausmerkeissä se on tavallista tekstiä, jossa toimivat alla
kuvatut koodit. Merkkien `<` ja `>` välissä se on [HTML-tyylistä](./html-text), ja sen osat
voivat olla lihavoituja tai erivärisiä.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` jättää solmun tyhjäksi. [Tietueessa](./records) nimiö myös jakaa solmun kenttiin.

## Uudet rivit {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Uudelle riville on kolme koodia. Ne kertovat myös, mihin siihen **päättyvä** rivi tulee:
`\n` keskelle, `\l` vasemmalle ja `\r` oikealle.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Jos haluat koko tekstin vasemmalle, päätä myös viimeinen rivi koodiin `\l`. Ilman sitä
viimeinen rivi on keskellä.

Tekstiä ei koskaan rivitetä puolestasi. Pitkä nimiö tekee leveän solmun.

## Nimet tekstissä {#type-escstring}

<KeywordFacts ids="type:escString" />

Jotkin koodit edustavat nimeä. Aseta tällainen nimiö kerran kaikille solmuille tai kaarille,
niin jokainen näyttää omansa. Ne toimivat sellaisinaan nimiöissä ja linkeissä; vihjetekstissä
kirjoita kaksi kenoviivaa. Osoita solmua, niin näet sen vihjetekstin.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Kenoviivan kirjoittamiseen tarvitaan kaksi: `"C:\\temp"`.

## \N, \G ja \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` on solmun nimi. Se toimii vain solmuissa.
- `\G` on sen graafin tai klusterin nimi, johon nimiö kuuluu.
- `\L` on itse nimiö. Se on linkkejä ja vihjetekstejä varten, ei nimiöitä.

[Vihjetekstissä](./links#tooltip) nämä koodit ja `\E`, `\T` ja `\H` tarvitsevat kaksi
kenoviivaa: `\\N`. Yhdellä saat vain kirjaimen. Näin on myös Graphvizissä.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T ja \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Kaarille: `\T` on alussa (tail) olevan solmun nimi, `\H` kärjessä (head) olevan, ja `\E` on
molemmat, operaattori välissään.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Erikoismerkit {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Voit kirjoittaa minkä tahansa merkin sellaisenaan. Tai voit kirjoittaa sen HTML:n tapaan,
nimellä tai numerolla: `&eacute;`, `&#945;`, `&#x3b1;`. Nimi, jota ei ole olemassa, jää
sellaiseksi kuin kirjoitit sen.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Kertoo, mistä `\l` ja `\r` mittaavat. Oletuksena se on solmun reuna. Arvolla `true` se on
tekstin levein rivi, joten rivit pysyvät yhdessä.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphvizin dokumentaatio mainitsee sen myös kaarille, klustereille ja graafille. Niissä se ei
tee mitään.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attr-types/escString/), jonka lisenssi
on [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
