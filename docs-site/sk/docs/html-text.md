---
description: Kombinujte v jednom popisku hrubé písmo, farby a veľkosti
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Popisky v štýle HTML: text

Popisok medzi `<` a `>` namiesto úvodzoviek môže meniť vzhľad od slova k slovu.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Na čo si dať pozor:

- Len vyzerá ako HTML. Existujú iba prvky z tejto stránky, prvky zo stránky o
  [tabuľkách](./html-tables) a [`MATH`](./math#math) pre vzorce.
- Každý prvok uzavrite: `<BR/>`, nie `<BR>`.
- Znaky `&`, `<` a `>` v texte píšte ako `&amp;`, `&lt;` a `&gt;`.
- `\n` a iné kódy so spätnou lomkou nefungujú. Použite `<BR/>`.

Po chybe sa uzol nakreslí bez popisku a nastane chyba. Príkaz `dot` z Graphvizu nenakreslí vôbec
nič.

## Hrubé písmo, kurzíva a čiary {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Hrubé písmo, kurzíva, čiara pod textom, nad ním alebo cez neho. Môžete ich vkladať do seba.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Dolný a horný index {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Posunie text dolu alebo hore. Text sa nezmenší. Na to okolo neho dajte `FONT`.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nové riadky {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` hovorí, kam pôjde riadok, ktorý sa tam **končí**. Dajte ho teda aj na koniec
posledného riadka.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Zalomenie riadka v samotnom súbore DOT sa nezobrazí, ale medzery na začiatku ďalšieho riadka
áno. Text preto neodsadzujte.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Mení farbu, písmo alebo veľkosť toho, čo je v ňom. Čo vynecháte, zostane také, ako je okolo
neho.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Komentáre {#comment}

<KeywordFacts ids="html:comment" />

Text medzi `<!--` a `-->` sa vynechá.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/shapes.html#html), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
