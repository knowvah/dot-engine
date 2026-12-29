---
description: Style cellerne i en tabel, lav links af dem, og forbind kanter til dem
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-lignende etiketter: rammer, farver, links

Sådan får du en [tabel](./html-tables) til at se ud, som du vil, og sådan bruger kanter og
links dens celler.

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

Den første linje med indstillinger er værd at huske: den giver en tabel med enkeltstreger.

## Rammer

### BORDER og CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Stregernes tykkelse i punkter; `0` er ingen streg. `BORDER` på en tabel er stregen omkring
den og gælder også for cellerne. Vil du give cellerne en anden streg end tabellen, så brug `CELLBORDER` til
dem alle eller `BORDER` på én.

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

Hvilke sider der får en streg: en hvilken som helst af `L`, `T`, `R` og `B`, for venstre,
top, højre og bund.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

En tom værdi giver alle fire sider. Vil du have ingen, så brug `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` gør hjørnerne runde. `DASHED` og `DOTTED` ændrer stregen, og `INVIS` skjuler den.
`RADIAL` er til [farveovergange](#table-gradientangle). Brug kommaer til mere end én, som i
`"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphviz-dokumentationen nævner kun `ROUNDED` og `RADIAL`. De andre virker også dér.

## Farver

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Stregernes farve. En celle uden en tager sin tabels, og en tabel sin knudes. Til teksten
skal du bruge [`FONT`](./html-text#font).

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

Farven bag tabellen eller cellen.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Farveovergange {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Med to farver i `BGCOLOR` løber den ene over i den anden, fra venstre mod højre.
`GRADIENTANGLE` drejer det, i grader, mod uret. Med `STYLE="RADIAL"` er den første farve i
midten.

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

## Billeder {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

En celle kan indeholde et billede i stedet for tekst. `SRC` er dets adresse; det, siden om
[billeder i knuder](./images) siger om den, gælder også her. Tekst skal i sin egen celle: en
celle med begge dele er en fejl.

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

`SCALE="TRUE"` gør billedet så stort, som cellen tillader. De andre værdier er dem fra
[`imagescale`](./images#imagescale), med den samme ulempe. Uden `SCALE` gælder knudens
`imagescale`.

## Kanter til en celle {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` giver en tabel eller en celle et navn. En kant går til den som `node:name`. Vil du
også vælge siden, så tilføj en retning: `node:name:e` er dens højre side.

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

## Links

### HREF og TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Gør tabellen eller cellen til et link. `TARGET="_blank"` åbner det i en ny fane. `TARGET`
gør ingenting uden en `HREF`.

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

To navne for én ting: den tekst, der vises, når du peger på tabellen eller cellen. Den
behøver ingen `HREF`.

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

Brug kun én af dem. Med begge viser dot-engine `TITLE`, og Graphviz den sidste.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Linkets id i SVG'en, til et script eller et typografiark (stylesheet). Det skrives kun, hvis
der er en `HREF`, en `TITLE` eller et `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html#html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
