---
description: Dați stil celulelor unui tabel, faceți-le linkuri și uniți muchii cu ele
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Etichete în stil HTML: borduri, culori, linkuri

Cum să faceți un [tabel](./html-tables) să arate cum doriți și cum îi folosesc celulele
muchiile și linkurile.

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

Merită reținut acel prim rând de setări: dă un tabel cu linii simple.

## Borduri

### BORDER și CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Grosimea liniilor, în puncte; `0` înseamnă nicio linie. `BORDER` al unui tabel este linia din
jurul lui și contează și pentru celule. Pentru a da celulelor o altă linie decât a tabelului,
folosiți `CELLBORDER` pentru toate sau `BORDER` pe una.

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

Care laturi primesc o linie: oricare dintre `L`, `T`, `R` și `B`, pentru stânga, sus, dreapta
și jos.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

O valoare goală dă toate cele patru laturi. Pentru niciuna, folosiți `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` rotunjește colțurile. `DASHED` și `DOTTED` schimbă linia, iar `INVIS` o ascunde.
`RADIAL` este pentru [gradienți](#table-gradientangle). Folosiți virgule pentru mai multe de
una, ca în `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Documentația Graphviz numește doar `ROUNDED` și `RADIAL`. Celelalte funcționează și acolo.

## Culori

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Culoarea liniilor. O celulă fără ea o ia pe cea a tabelului său, iar un tabel pe cea a nodului
său. Pentru text, folosiți [`FONT`](./html-text#font).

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

Culoarea din spatele tabelului sau al celulei.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Gradienți {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Cu două culori în `BGCOLOR`, una trece în cealaltă, de la stânga la dreapta. `GRADIENTANGLE`
rotește aceasta, în grade, în sens invers acelor de ceasornic. Cu `STYLE="RADIAL"`, prima
culoare este în centru.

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

## Imagini {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

O celulă poate conține o imagine în loc de text. `SRC` este adresa ei; ce spune despre ea
pagina despre [imagini în noduri](./images) este valabil și aici. Textul se pune într-o celulă
separată: o celulă cu ambele este o eroare.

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

`SCALE="TRUE"` face imaginea atât de mare cât permite celula. Celelalte valori sunt cele ale lui
[`imagescale`](./images#imagescale), cu același dezavantaj. Fără `SCALE`, contează
`imagescale` al nodului.

## Muchii către o celulă {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` dă un nume unui tabel sau unei celule. O muchie merge la el ca `node:name`. Pentru a
alege și latura, adăugați o direcție: `node:name:e` este latura lui din dreapta.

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

## Linkuri

### HREF și TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Face din tabel sau din celulă un link. `TARGET="_blank"` îl deschide într-o filă nouă. `TARGET`
nu face nimic fără un `HREF`.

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

### TITLE și TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Două nume pentru același lucru: textul care apare când țineți cursorul pe tabel sau pe celulă.
Nu are nevoie de `HREF`.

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

Folosiți numai unul dintre ele. Cu ambele, dot-engine arată `TITLE`, iar Graphviz pe ultimul.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Id-ul linkului în SVG, pentru un script sau o foaie de stil. Este scris doar dacă există un
`HREF`, un `TITLE` sau un `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/shapes.html#html), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
