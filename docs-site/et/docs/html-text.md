---
description: Segage ühes sildis paksu kirja, värve ja suurusi
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-laadsed sildid: tekst

Silt, mis on jutumärkide asemel märkide `<` ja `>` vahel, võib muuta oma välimust sõnast
sõnasse.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Mida tähele panna:

- See ainult näeb välja nagu HTML. Olemas on ainult selle lehe elemendid,
  [tabelite](./html-tables) omad ja [`MATH`](./math#math) valemite jaoks.
- Sulgege iga element: `<BR/>`, mitte `<BR>`.
- Kirjutage tekstis `&`, `<` ja `>` kujul `&amp;`, `&lt;` ja `&gt;`.
- `\n` ja muud kaldkriipsuga koodid ei tööta. Kasutage `<BR/>`.

Vea korral joonistatakse sõlm ilma sildita ja antakse veateade. Graphvizi käsk `dot` ei
joonista üldse midagi.

## Paks kiri, kursiiv ja jooned {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Paks kiri, kursiiv, joon teksti all, kohal või läbi teksti. Ühe saab panna teise sisse.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Madal ja kõrge tekst {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Nihutab teksti alla või üles. See ei lähe väiksemaks. Selleks pange selle ümber `FONT`.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Uued read {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` ütleb, kuhu läheb rida, mis seal **lõpeb**. Seega pange üks ka viimase rea lõppu.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

DOT-faili enda reavahetust ei näidata, küll aga järgmise rea alguses olevaid tühikuid. Seega
ärge teksti taandage.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Muudab oma sisu värvi, fonti või suurust. See, mille ära jätate, jääb selliseks,
nagu see on selle ümber.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Kommentaarid {#comment}

<KeywordFacts ids="html:comment" />

Tekst märkide `<!--` ja `-->` vahel jäetakse välja.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/shapes.html#html),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
