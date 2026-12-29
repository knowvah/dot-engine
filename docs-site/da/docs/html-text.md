---
description: Bland fed skrift, farver og størrelser i én etiket
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-lignende etiketter: tekst

En etiket mellem `<` og `>` i stedet for anførselstegn kan skifte udseende fra ord til ord.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Hvad du skal holde øje med:

- Den ligner kun HTML. Der findes kun elementerne på denne side, dem til
  [tabeller](./html-tables) og [`MATH`](./math#math) til formler.
- Luk hvert element: `<BR/>`, ikke `<BR>`.
- Skriv `&`, `<` og `>` i teksten som `&amp;`, `&lt;` og `&gt;`.
- `\n` og andre koder med en omvendt skråstreg virker ikke. Brug `<BR/>`.

Efter en fejl tegnes knuden uden sin etiket, og der kommer en fejlmelding. Graphviz'
kommando `dot` tegner slet ingenting.

## Fed, kursiv og streger {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Fed, kursiv, en streg under, over eller igennem teksten. Du kan sætte den ene inden i den
anden.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Sænket og hævet tekst {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Flytter teksten ned eller op. Den bliver ikke mindre. Til det skal du sætte en `FONT` omkring
den.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nye linjer {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` siger, hvor den linje, der **slutter** dér, placeres. Så sæt også en sidst på den
sidste linje.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Et linjeskift i selve DOT-filen ses ikke, men mellemrummene i begyndelsen af den næste linje
gør. Så indryk ikke teksten.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Ændrer farven, skrifttypen eller størrelsen for det, der står i den. Det, du udelader,
forbliver, som det er omkring den.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Kommentarer {#comment}

<KeywordFacts ids="html:comment" />

Tekst mellem `<!--` og `-->` udelades.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html#html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
