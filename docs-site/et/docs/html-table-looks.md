---
description: Kujundage tabeli lahtreid, lisage neile linke ja ühendage nendega servi
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-laadsed sildid: äärised, värvid, lingid

Kuidas panna [tabel](./html-tables) välja nägema nii, nagu soovite, ning kuidas servad ja
lingid selle lahtreid kasutavad.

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

See esimene sätete rida tasub meelde jätta: see annab üksikjoontega tabeli.

## Äärised

### BORDER ja CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Joonte paksus punktides; `0` tähendab, et joont pole. Tabeli `BORDER` on joon selle ümber ja
see kehtib ka lahtrite kohta. Et anda lahtritele tabelist erinev joon, kasutage
atribuuti `CELLBORDER` neile kõigile või `BORDER` ühele.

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

Millised küljed saavad joone: suvalised tähtedest `L`, `T`, `R` ja `B`, mis tähistavad
vasakut, ülemist, paremat ja alumist külge.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Tühi väärtus annab kõik neli külge. Kui ühtki ei soovi, kasutage `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` teeb nurgad ümaraks. `DASHED` ja `DOTTED` muudavad joont ning `INVIS` peidab selle.
`RADIAL` on [värviüleminekute](#table-gradientangle) jaoks. Mitme väärtuse korral kasutage
komasid, nagu väärtuses `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphvizi dokumentatsioon nimetab ainult väärtusi `ROUNDED` ja `RADIAL`. Ülejäänud töötavad
ka seal.

## Värvid

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Joonte värv. Lahter, millel seda pole, võtab oma tabeli värvi ja tabel oma sõlme värvi.
Teksti jaoks kasutage elementi [`FONT`](./html-text#font).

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

Värv tabeli või lahtri taga.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Värviüleminekud {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Kahe värviga atribuudis `BGCOLOR` läheb üks teiseks üle, vasakult paremale.
`GRADIENTANGLE` pöörab seda, kraadides, vastupäeva. Määranguga `STYLE="RADIAL"` on esimene
värv keskel.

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

## Pildid {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Lahtris võib teksti asemel olla pilt. `SRC` on selle aadress; see, mida ütleb selle kohta
leht [pildid sõlmedes](./images), kehtib ka siin. Tekst läheb omaette lahtrisse: lahter,
milles on mõlemad, on viga.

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

`SCALE="TRUE"` teeb pildi nii suureks, kui lahter lubab. Teised väärtused on samad mis
atribuudil [`imagescale`](./images#imagescale), sama puudusega. Ilma atribuudita `SCALE`
loeb sõlme `imagescale`.

## Servad lahtrisse {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` annab tabelile või lahtrile nime. Serv läheb selle juurde kujul `node:name`. Et valida
ka külg, lisage suund: `node:name:e` on selle parem külg.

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

## Lingid

### HREF ja TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Teeb tabelist või lahtrist lingi. `TARGET="_blank"` avab selle uuel vahekaardil. `TARGET` ei
tee midagi ilma atribuudita `HREF`.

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

### TITLE ja TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Ühe asja kaks nime: tekst, mis ilmub, kui viite kursori tabeli või lahtri kohale. See ei
vaja atribuuti `HREF`.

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

Kasutage neist ainult üht. Mõlema korral näitab dot-engine atribuuti `TITLE` ja Graphviz
viimast.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Lingi id SVG-s, skripti või laadilehe jaoks. See kirjutatakse ainult siis, kui on `HREF`,
`TITLE` või `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/shapes.html#html),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
