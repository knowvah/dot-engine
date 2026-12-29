---
description: Stílsettu reiti töflu, gerðu þá að tenglum og tengdu leggi við þá
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-leg merki: jaðrar, litir, tenglar

Hvernig láta má [töflu](./html-tables) líta út eins og þú vilt og hvernig leggir og tenglar
nota reiti hennar.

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

Þessa fyrstu stillingalínu er vert að muna: hún gefur töflu með einföldum línum.

## Jaðrar

### BORDER og CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Þykkt línanna, í punktum; `0` er engin lína. `BORDER` á töflu er línan umhverfis hana og
gildir líka um reitina. Til að gefa reitunum aðra línu en töflunni skaltu nota `CELLBORDER`
fyrir þá alla, eða `BORDER` á einum.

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

Hvaða hliðar fá línu: einhverjar af `L`, `T`, `R` og `B`, fyrir vinstri, efri, hægri og
neðri.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Tómt gildi gefur allar fjórar hliðar. Fyrir enga skaltu nota `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` gerir hornin rúnnuð. `DASHED` og `DOTTED` breyta línunni og `INVIS` felur hana.
`RADIAL` er fyrir [litstigla](#table-gradientangle). Notaðu kommur fyrir fleiri en eitt,
eins og í `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Skjölun Graphviz nefnir aðeins `ROUNDED` og `RADIAL`. Hin virka þar líka.

## Litir

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Litur línanna. Reitur án litar tekur lit töflu sinnar og tafla lit hnúts síns. Fyrir
textann skaltu nota [`FONT`](./html-text#font).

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

Liturinn á bak við töfluna eða reitinn.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Litstiglar {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Með tveimur litum í `BGCOLOR` rennur annar yfir í hinn, frá vinstri til hægri.
`GRADIENTANGLE` snýr því, í gráðum, rangsælis. Með `STYLE="RADIAL"` er fyrri liturinn í
miðjunni.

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

## Myndir {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Reitur getur geymt mynd í stað texta. `SRC` er vistfang hennar; það sem síðan um
[myndir í hnútum](./images) segir um það á líka við hér. Texti fer í eigin reit: reitur með
hvoru tveggja er villa.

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

`SCALE="TRUE"` gerir myndina eins stóra og reiturinn leyfir. Hin gildin eru þau sömu og í
[`imagescale`](./images#imagescale), með sama gallanum. Án `SCALE` gildir `imagescale` á
hnútnum.

## Leggir að reit {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` gefur töflu eða reit nafn. Leggur fer að því sem `node:name`. Til að velja líka
hliðina skaltu bæta við átt: `node:name:e` er hægri hlið þess.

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

## Tenglar

### HREF og TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Gerir töfluna eða reitinn að tengli. `TARGET="_blank"` opnar hann í nýjum flipa. `TARGET`
gerir ekkert án `HREF`.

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

### TITLE og TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Tvö nöfn á sama hlutnum: textinn sem birtist þegar þú bendir á töfluna eða reitinn. Hann
þarf ekkert `HREF`.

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

Notaðu aðeins annað þeirra. Með báðum sýnir dot-engine `TITLE` og Graphviz það síðasta.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Auðkenni tengilsins í SVG-skránni, fyrir skriftu eða stílsnið. Það er aðeins skrifað ef
`HREF`, `TITLE` eða `TOOLTIP` er til staðar.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/shapes.html#html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
