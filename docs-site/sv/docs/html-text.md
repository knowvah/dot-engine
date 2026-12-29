---
description: Blanda fetstil, färger och storlekar i en etikett
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-liknande etiketter: text

En etikett mellan `<` och `>` i stället för citattecken kan ändra utseende från ord till ord.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Att hålla ögonen på:

- Det ser bara ut som HTML. Det finns bara elementen på den här sidan,
  de för [tabeller](./html-tables) och [`MATH`](./math#math) för formler.
- Stäng varje element: `<BR/>`, inte `<BR>`.
- Skriv `&`, `<` och `>` i texten som `&amp;`, `&lt;` och `&gt;`.
- `\n` och andra koder med omvänt snedstreck fungerar inte. Använd `<BR/>`.

Efter ett misstag ritas noden utan sin etikett, och det blir ett fel. Graphviz kommando `dot`
ritar ingenting alls.

## Fet, kursiv och linjer {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Fetstil, kursiv, en linje under, över eller genom texten. Du kan sätta den ena inuti den
andra.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Nedsänkt och upphöjd text {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Flyttar texten nedåt eller uppåt. Den blir inte mindre. För det, sätt en `FONT` runt den.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nya rader {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` säger vart den rad som **slutar** där hamnar. Sätt därför en i slutet av sista raden
också.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

En radbrytning i själva DOT-filen syns inte, men blankstegen i början av nästa rad gör det.
Dra därför inte in texten.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Ändrar färg, typsnitt eller storlek för det som finns i den. Det du utelämnar förblir som det
är runt omkring.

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

Text mellan `<!--` och `-->` utelämnas.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html#html),
licensierad under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
