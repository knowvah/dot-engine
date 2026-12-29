---
description: Yhdistä lihavointia, värejä ja kokoja yhdessä nimiössä
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-tyyliset nimiöt: teksti

Lainausmerkkien sijaan merkkien `<` ja `>` välissä oleva nimiö voi vaihtaa ulkoasua sanasta
toiseen.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Huomaa nämä:

- Se vain näyttää HTML:ltä. On vain tämän sivun elementit,
  [taulukoiden](./html-tables) elementit ja [`MATH`](./math#math) kaavoja varten.
- Sulje jokainen elementti: `<BR/>`, ei `<BR>`.
- Kirjoita `&`, `<` ja `>` tekstiin muodoissa `&amp;`, `&lt;` ja `&gt;`.
- `\n` ja muut kenoviivakoodit eivät toimi. Käytä `<BR/>`.

Virheen jälkeen solmu piirretään ilman nimiötään, ja tulee virhe. Graphvizin `dot`-komento ei
piirrä mitään.

## Lihavointi, kursivointi ja viivat {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Lihavointi, kursivointi sekä viiva tekstin alla, yllä tai yli. Voit laittaa yhden toisen
sisään.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Ala- ja yläindeksi {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Siirtää tekstiä alas tai ylös. Teksti ei pienene. Pienennä se ympäröimällä se
`FONT`-elementillä.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Uudet rivit {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` kertoo, mihin siihen **päättyvä** rivi tulee. Pane sellainen siis myös viimeisen
rivin loppuun.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Itse DOT-tiedoston rivinvaihto ei näy, mutta seuraavan rivin alussa olevat välilyönnit
näkyvät. Älä siis sisennä tekstiä.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Muuttaa sisällään olevan tekstin väriä, fonttia tai kokoa. Se, minkä jätät pois, pysyy
sellaisena kuin se on ympärillä.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Kommentit {#comment}

<KeywordFacts ids="html:comment" />

Merkkien `<!--` ja `-->` välissä oleva teksti jätetään pois.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/shapes.html#html), jonka lisenssi
on [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
