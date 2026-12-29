---
description: Gi cellene i en tabell stil, gjør dem til lenker og koble kanter til dem
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-lignende etiketter: rammer, farger, lenker

Hvordan du får en [tabell](./html-tables) til å se ut slik du vil, og hvordan kanter og
lenker bruker cellene i den.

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

Den første linjen med innstillinger er verdt å huske: den gir en tabell med enkle linjer.

## Rammer

### BORDER og CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Tykkelsen på linjene, i punkt; `0` er ingen linje. `BORDER` på en tabell er linjen rundt den,
og gjelder også for cellene. For å gi cellene en annen linje enn tabellen bruker du `CELLBORDER` for alle,
eller `BORDER` på én.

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

Hvilke sider som får en linje: hvilke som helst av `L`, `T`, `R` og `B`, for venstre, oppe,
høyre og nede.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

En tom verdi gir alle fire sidene. For ingen bruker du `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` gjør hjørnene runde. `DASHED` og `DOTTED` endrer linjen, og `INVIS` skjuler den.
`RADIAL` er for [fargeoverganger](#table-gradientangle). Bruk komma for mer enn én, som i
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

Graphviz-dokumentasjonen nevner bare `ROUNDED` og `RADIAL`. De andre virker der også.

## Farger

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Fargen på linjene. En celle uten tar den fra tabellen sin, og en tabell fra noden sin. Til
teksten bruker du [`FONT`](./html-text#font).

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

Fargen bak tabellen eller cellen.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Fargeoverganger {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Med to farger i `BGCOLOR` går den ene over i den andre, fra venstre til høyre.
`GRADIENTANGLE` dreier det, i grader, mot klokken. Med `STYLE="RADIAL"` er den første fargen
i midten.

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

## Bilder {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

En celle kan inneholde et bilde i stedet for tekst. `SRC` er adressen til det; det siden om
[bilder i noder](./images) sier om den, gjelder her også. Tekst skal stå i sin egen celle: en
celle med begge deler er en feil.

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

`SCALE="TRUE"` gjør bildet så stort som cellen tillater. De andre verdiene er de samme som for
[`imagescale`](./images#imagescale), med den samme ulempen. Uten `SCALE` er det `imagescale`
på noden som teller.

## Kanter til en celle {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` gir en tabell eller en celle et navn. En kant går til den som `node:name`. For å velge
siden også legger du til en retning: `node:name:e` er høyre side.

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

## Lenker

### HREF og TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Gjør tabellen eller cellen til en lenke. `TARGET="_blank"` åpner den i en ny fane. `TARGET`
gjør ingenting uten en `HREF`.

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

To navn på én ting: teksten som dukker opp når du peker på tabellen eller cellen. Den trenger
ingen `HREF`.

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

Bruk bare én av dem. Med begge viser dot-engine `TITLE`, og Graphviz den siste.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

ID-en til lenken i SVG-en, for et skript eller et stilark. Den skrives bare hvis det finnes en
`HREF`, en `TITLE` eller en `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/shapes.html#html), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
