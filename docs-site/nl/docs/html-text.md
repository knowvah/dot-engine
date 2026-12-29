---
description: Meng vet, kleuren en groottes in één label
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-achtige labels: tekst

Een label tussen `<` en `>` in plaats van aanhalingstekens kan van woord tot woord van
uiterlijk veranderen.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Waarop u moet letten:

- Het lijkt alleen op HTML. Er zijn alleen de elementen op deze pagina, die voor
  [tabellen](./html-tables), en [`MATH`](./math#math) voor formules.
- Sluit elk element: `<BR/>`, niet `<BR>`.
- Schrijf `&`, `<` en `>` in de tekst als `&amp;`, `&lt;` en `&gt;`.
- `\n` en andere codes met een backslash werken niet. Gebruik `<BR/>`.

Na een fout wordt de knoop zonder zijn label getekend, en is er een foutmelding. De opdracht
`dot` van Graphviz tekent helemaal niets.

## Vet, cursief en lijnen {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Vet, cursief, een lijn onder, boven of door de tekst. U kunt het ene binnen het andere zetten.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Lage en hoge tekst {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Verplaatst de tekst omlaag of omhoog. Die wordt niet kleiner. Zet er daarvoor een `FONT`
omheen.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nieuwe regels {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` zegt waar de regel die daar **eindigt** komt. Zet er dus ook een aan het einde van de
laatste regel.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Een regeleinde in het DOT-bestand zelf is niet te zien, maar de spaties aan het begin van de
volgende regel wel. Spring de tekst dus niet in.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Verandert de kleur, het lettertype of de grootte van wat erin staat. Wat u weglaat, blijft
zoals eromheen.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Commentaar {#comment}

<KeywordFacts ids="html:comment" />

Tekst tussen `<!--` en `-->` wordt weggelaten.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/shapes.html#html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
