---
description: Zbuduj węzeł w formie tabeli
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etykiety w stylu HTML: tabele

Etykieta między `<` a `>` zamiast cudzysłowów jest odczytywana jako mały język podobny do
HTML. Z tabelą w środku węzeł może mieć wiersze, kolumny i komórki różnych rozmiarów.

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

Zanim zaczniesz, musisz wiedzieć o trzech rzeczach:

- Ustaw `shape=plain`. Wtedy tabela jest całym węzłem. Przy innych kształtach tabela leży
  wewnątrz kształtu.
- To nie jest HTML. Istnieją tylko elementy i atrybuty opisane na tych stronach, a każdy
  element musi być zamknięty: `<HR/>`, nie `<HR>`.
- Nazwy można pisać wielkimi literami lub nie. Na tych stronach używamy wielkich.

Wszystkie rozmiary są w punktach: 72 na cal.

## Tabele, wiersze i komórki {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` zawiera wiersze, `TR` zawiera komórki, a `TD` zawiera tekst, obraz lub inną tabelę.
Komórka zawiera jedno z nich, a nie ich mieszankę.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

Inna nazwa `TR`. **Nie** jest to komórka nagłówkowa, jak w HTML. Na nagłówek użyj `TD` z
pogrubionym tekstem.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## Komórki obejmujące kilka pól {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Liczba kolumn lub wierszy, które obejmuje komórka. Wiersz wymienia tylko komórki, które się
w nim zaczynają, więc drugi wiersz tutaj ma dwie komórki, a nie trzy.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## Linie między komórkami

### HR i VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Jedna linia między dwoma wierszami albo między dwiema komórkami wiersza. Najlepiej widać je
bez obramowań komórek.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS i COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Takie same linie między wszystkimi wierszami albo wszystkimi kolumnami. Jedyną wartością
jest `*`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## Rozmiar

### Rozmiar tabeli {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` i `HEIGHT` to minimum, jakie zajmuje tabela. Nadal rośnie, gdy jej zawartość
potrzebuje więcej. Gdy potrzebuje mniej, komórki zachowują swój rozmiar i zostają u góry po
lewej. Aby powiększyć komórki, ustaw rozmiar na nich.

Przy `FIXEDSIZE="TRUE"` tabela nie rośnie. Wymaga to zarówno `WIDTH`, jak i `HEIGHT`.
Zawartość, która się nie mieści, wystaje i pojawia się ostrzeżenie.

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### Rozmiar komórki {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

To samo dla jednej komórki. Reszta jej kolumny robi się tak samo szeroka, a reszta wiersza
tak samo wysoka. Komórka z `FIXEDSIZE="TRUE"` nie zważa na to, jak duża jest jej zawartość,
ale nadal wypełnia swoją kolumnę i wiersz.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## Wyrównanie

### W komórce {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Gdzie trafia zawartość w komórce, która jest od niej większa.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

Wiersze tekstu przesuwają się razem, jako jeden blok. Przy `ALIGN="TEXT"` każdy wiersz jest
ustawiany osobno na całej szerokości komórki, tak jak mówi jego `BR`.

### Wiersze tekstu {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Gdzie trafiają wiersze wewnątrz bloku tekstu. Dotyczy każdego wiersza w komórce z wyjątkiem
tych, które kończą się elementem `BR` z własnym `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Tabela w komórce {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Gdzie trafia tabela w otaczającej ją komórce. Działa to tylko dla tabeli z
`FIXEDSIZE="TRUE"`; każda inna tabela rośnie, aż wypełni komórkę. Na tabeli, która nie jest
w komórce, oba atrybuty nic nie robią.

Dwie wartości `ALIGN` są nietypowe. Przy `RIGHT` tabela jest rysowana za szeroka, poza
krawędź komórki, w Graphvizie też. Przy `LEFT` zachowuje tutaj własną szerokość, ale
Graphviz rysuje ją tak szeroką, jak jest wysoka.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## Odstępy

### Wewnątrz komórek {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Odstęp między obramowaniem komórki a jej zawartością. Ustaw go na tabeli dla wszystkich
komórek albo na jednej komórce.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Między komórkami {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Odstęp między dwiema komórkami oraz między komórkami a obramowaniem tabeli. Przy
`CELLSPACING="0"` obramowania komórek się stykają.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING na komórce {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Komórka przyjmuje `CELLSPACING`, ale niczego to nie zmienia, w Graphvizie też nie. Ustaw go
na tabeli.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/shapes.html#html),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
