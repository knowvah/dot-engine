---
description: Smíchejte v jednom popisku tučné písmo, barvy a velikosti
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Popisky ve stylu HTML: text

Popisek mezi `<` a `>` místo uvozovek může měnit svůj vzhled slovo od slova.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Na co dávat pozor:

- Jen to vypadá jako HTML. Existují pouze prvky z této stránky, prvky pro
  [tabulky](./html-tables) a [`MATH`](./math#math) pro vzorce.
- Uzavřete každý prvek: `<BR/>`, ne `<BR>`.
- `&`, `<` a `>` v textu pište jako `&amp;`, `&lt;` a `&gt;`.
- `\n` a další kódy se zpětným lomítkem nefungují. Použijte `<BR/>`.

Po chybě se uzel nakreslí bez popisku a nahlásí se chyba. Příkaz `dot` z Graphvizu nenakreslí
vůbec nic.

## Tučné písmo, kurzíva a čáry {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Tučné písmo, kurzíva, čára pod textem, nad ním nebo přes něj. Můžete je vkládat jedno do
druhého.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Dolní a horní index {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Posune text dolů nebo nahoru. Text se nezmenší. K tomu kolem něj dejte `FONT`.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nové řádky {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` říká, kam patří řádek, který tam **končí**. Dejte ho proto i na konec posledního
řádku.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Zalomení řádku v samotném souboru DOT se neprojeví, ale mezery na začátku dalšího řádku
ano. Text proto neodsazujte.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Změní barvu, písmo nebo velikost toho, co je uvnitř. Co vynecháte, zůstane takové, jaké je
okolí.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Komentáře {#comment}

<KeywordFacts ids="html:comment" />

Text mezi `<!--` a `-->` se vypustí.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/shapes.html#html), dostupné pod
licencí [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
