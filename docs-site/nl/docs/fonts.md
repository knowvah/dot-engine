---
description: Verander het lettertype, de grootte en de kleur ervan
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lettertypen

Tekst is zwart, 14 punten hoog, en in Times, tenzij u iets anders zegt.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

De graaf, knopen en kanten worden los van elkaar ingesteld. Om overal één lettertype te
gebruiken, stelt u het drie keer in:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Om alleen een deel van een label te veranderen, zie [HTML-achtige tekst](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

De naam van een lettertype. Het is geen deel van de tekening: wie ernaar kijkt, moet het
lettertype hebben, of ziet een ander lettertype. Voor een lijst zet u komma's tussen de
namen, zoals in CSS. Het eerste dat er is, wordt gebruikt.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` en `Oblique` na een koppelteken werken voor de lettertypen die elke
PostScript-printer heeft: onder meer Times, Helvetica en Courier. Gebruik voor andere
lettertypen een [HTML-achtig label](./html-text) met `<B>` of `<I>`.

Knopen krijgen hun grootte op basis van de breedte van de tekst in dat lettertype. Hoe
dot-engine die meet, staat in [Tekstmeting](/nl/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

De grootte in punten. Knopen groeien mee. Gebruik 1 of meer: Graphviz neemt een kleiner getal
als 1, en dot-engine doet dat nog niet.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Alleen de kleur van de tekst. Gebruik een naam, zoals `blue`, of een code, zoals `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Twee waarden werken hier anders. `none` geeft zwarte tekst, waar Graphviz helemaal geen tekst
tekent. Een lijst van kleuren geeft ook zwarte tekst, met een waarschuwing.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Hoe de namen van drie oude lettertypen in de SVG worden geschreven: Times, Helvetica en
Courier. Met `svg` wordt Helvetica `sans-Serif` en Courier `monospace`. Zonder dat, of met
`ps` of `gd`, blijft de naam behouden en komt er een algemene bij: `Helvetica,sans-Serif`.
Andere lettertypen veranderen niet.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

U hebt het zelden nodig.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/fontname/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
