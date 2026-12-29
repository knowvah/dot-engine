---
description: Nadaj styl komórkom tabeli, zrób z nich linki i prowadź do nich krawędzie
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Etykiety w stylu HTML: obramowania, kolory, linki

Jak sprawić, żeby [tabela](./html-tables) wyglądała tak, jak chcesz, i jak krawędzie i linki
korzystają z jej komórek.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

Ten pierwszy wiersz ustawień warto zapamiętać: daje tabelę z pojedynczymi liniami.

## Obramowania

### BORDER i CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Grubość linii w punktach; `0` oznacza brak linii. `BORDER` tabeli to linia wokół niej i
dotyczy też komórek. Aby nadać komórkom inną linię niż
tabeli, użyj `CELLBORDER` dla wszystkich albo `BORDER` na jednej.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

Które boki dostają linię: dowolne z `L`, `T`, `R` i `B`, czyli lewy, górny, prawy i dolny.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Pusta wartość daje wszystkie cztery boki. Aby nie było żadnego, użyj `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` zaokrągla rogi. `DASHED` i `DOTTED` zmieniają linię, a `INVIS` ją ukrywa.
`RADIAL` służy do [gradientów](#table-gradientangle). Aby podać więcej niż jedną wartość,
rozdziel je przecinkami, jak w `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Dokumentacja Graphviz wymienia tylko `ROUNDED` i `RADIAL`. Pozostałe też tam działają.

## Kolory

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Kolor linii. Komórka bez niego bierze kolor swojej tabeli, a tabela kolor swojego węzła. Do
tekstu użyj [`FONT`](./html-text#font).

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

Kolor za tabelą lub komórką.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Gradienty {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Przy dwóch kolorach w `BGCOLOR` jeden przechodzi w drugi, od lewej do prawej.
`GRADIENTANGLE` to obraca, w stopniach, przeciwnie do ruchu wskazówek zegara. Przy
`STYLE="RADIAL"` pierwszy kolor jest w środku.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## Obrazy {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Komórka może zawierać obraz zamiast tekstu. `SRC` to jego adres; to, co mówi o nim strona o
[obrazach w węzłach](./images), obowiązuje także tutaj. Tekst trafia do osobnej komórki:
komórka z jednym i drugim to błąd.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` sprawia, że obraz jest tak duży, jak pozwala komórka. Pozostałe wartości to
te z [`imagescale`](./images#imagescale), z tą samą wadą. Bez `SCALE` liczy się
`imagescale` węzła.

## Krawędzie do komórki {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` nadaje tabeli lub komórce nazwę. Krawędź prowadzi do niej jako `node:name`. Aby
wybrać też bok, dodaj kierunek: `node:name:e` to jej prawy bok.

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## Linki

### HREF i TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Czyni z tabeli lub komórki link. `TARGET="_blank"` otwiera go w nowej karcie. `TARGET` bez
`HREF` nic nie robi.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE i TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Dwie nazwy jednej rzeczy: tekstu, który pojawia się po wskazaniu tabeli lub komórki. Nie
wymaga `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

Używaj tylko jednego z nich. Gdy są oba, dot-engine pokazuje `TITLE`, a Graphviz ostatni.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Identyfikator linku w SVG, dla skryptu lub arkusza stylów. Jest zapisywany tylko wtedy, gdy
jest `HREF`, `TITLE` lub `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/shapes.html#html),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
