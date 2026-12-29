---
description: Bland fet skrift, farger og størrelser i én etikett
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-lignende etiketter: tekst

En etikett mellom `<` og `>` i stedet for anførselstegn kan skifte utseende fra ord til ord.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Dette må du passe på:

- Det bare ligner på HTML. Det finnes bare elementene på denne siden, de for
  [tabeller](./html-tables), og [`MATH`](./math#math) for formler.
- Lukk hvert element: `<BR/>`, ikke `<BR>`.
- Skriv `&`, `<` og `>` i teksten som `&amp;`, `&lt;` og `&gt;`.
- `\n` og andre koder med omvendt skråstrek virker ikke. Bruk `<BR/>`.

Etter en feil tegnes noden uten etiketten sin, og det blir en feil. Graphviz sin
`dot`-kommando tegner ingenting i det hele tatt.

## Fet, kursiv og streker {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Fet, kursiv, en strek under, over eller gjennom teksten. Du kan sette den ene inni den andre.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Senket og hevet tekst {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Flytter teksten ned eller opp. Den blir ikke mindre. For det setter du en `FONT` rundt den.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nye linjer {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` sier hvor linjen som **slutter** der, skal stå. Sett derfor en på slutten av den
siste linjen også.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Et linjeskift i selve DOT-filen vises ikke, men mellomrommene i begynnelsen av neste linje
gjør det. Ikke rykk inn teksten.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Endrer fargen, skrifttypen eller størrelsen for det som står inni. Det du utelater, forblir
som det er rundt den.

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

Tekst mellom `<!--` og `-->` utelates.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/shapes.html#html), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
