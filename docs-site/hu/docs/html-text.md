---
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
description: Keverjen egy címkében vastag betűt, színeket és méreteket
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-szerű címkék: szöveg

Az idézőjelek helyett `<` és `>` között megadott címke szóról szóra változtathatja a
megjelenését.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Mire kell figyelni:

- Csak úgy néz ki, mint a HTML. Csak az ezen az oldalon szereplő elemek, a
  [táblázatoknál](./html-tables) szereplők és a képletekhez a [`MATH`](./math#math) létezik.
- Zárjon le minden elemet: `<BR/>`, nem `<BR>`.
- A szövegben a `&`, a `<` és a `>` jelet `&amp;`, `&lt;` és `&gt;` alakban írja.
- A `\n` és a többi fordított perjeles kód nem működik. Használja a `<BR/>` elemet.

Hiba után a csúcs a címkéje nélkül rajzolódik ki, és hibaüzenet keletkezik. A Graphviz `dot`
parancsa egyáltalán semmit sem rajzol.

## Vastag, dőlt és vonalak {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Vastag, dőlt, vonal a szöveg alatt, fölött vagy azon keresztül. Egymásba is teheti őket.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Alsó és felső szöveg {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Lejjebb vagy feljebb viszi a szöveget. Az nem lesz kisebb. Ahhoz vegye körül egy `FONT` elemmel.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Új sorok {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

Az `ALIGN` megmondja, hova kerül az a sor, amely ott **véget ér**. Ezért az utolsó sor végére is
tegyen egyet.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Magában a DOT-fájlban lévő sortörés nem látszik, de a következő sor elején álló szóközök igen.
Ezért ne húzza beljebb a szöveget.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Megváltoztatja a benne lévő szöveg színét, betűtípusát vagy méretét. Amit kihagy, az a
környezetével azonos marad.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Megjegyzések {#comment}

<KeywordFacts ids="html:comment" />

A `<!--` és a `-->` közötti szöveg kimarad.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/doc/info/shapes.html#html) alapulnak, amelynek
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
