---
description: Łącz pogrubienie, kolory i rozmiary w jednej etykiecie
sourceHash: c9d266c7c21df3d43ba274b5d64214f7c6d23d7c1768138a9632a71296418ffe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etykiety w stylu HTML: tekst

Etykieta między `<` a `>` zamiast cudzysłowów może zmieniać wygląd od słowa do słowa.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Na co uważać:

- To tylko wygląda jak HTML. Istnieją wyłącznie elementy z tej strony i te do
  [tabel](./html-tables).
- Zamykaj każdy element: `<BR/>`, nie `<BR>`.
- Znaki `&`, `<` i `>` w tekście zapisuj jako `&amp;`, `&lt;` i `&gt;`.
- `\n` i inne kody z ukośnikiem odwrotnym nie działają. Użyj `<BR/>`.

Po pomyłce węzeł jest rysowany bez etykiety i pojawia się błąd. Polecenie `dot` z Graphviz
nie rysuje wtedy niczego.

## Pogrubienie, kursywa i linie {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Pogrubienie, kursywa, linia pod tekstem, nad nim albo przez niego. Można wstawiać jedno w
drugie.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Tekst niżej i wyżej {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Przesuwa tekst w dół lub w górę. Tekst się nie zmniejsza. Aby go zmniejszyć, otocz go
elementem `FONT`.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nowe wiersze {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` mówi, gdzie trafia wiersz, który się w tym miejscu **kończy**. Wstaw go więc także
na końcu ostatniego wiersza.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Podziału wiersza w samym pliku DOT nie widać, ale spacje na początku następnego wiersza
tak. Dlatego nie wcinaj tekstu.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Zmienia kolor, czcionkę lub rozmiar tego, co jest w środku. To, co pominiesz, zostaje takie
jak wokół.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Komentarze {#comment}

<KeywordFacts ids="html:comment" />

Tekst między `<!--` a `-->` jest pomijany.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/shapes.html#html),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
