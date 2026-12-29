---
description: Ge tabellens celler en stil, länka dem och förbind kanter med dem
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-liknande etiketter: ramar, färger, länkar

Hur du får en [tabell](./html-tables) att se ut som du vill, och hur kanter och länkar
använder dess celler.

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

Den första raden med inställningar är värd att komma ihåg: den ger en tabell med enkla linjer.

## Ramar

### BORDER och CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Linjernas tjocklek, i punkter; `0` är ingen linje. `BORDER` på en tabell är linjen runt den,
och gäller också för cellerna. Om du vill ge cellerna en annan linje än tabellen, använd
`CELLBORDER` för alla, eller `BORDER` på en.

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

Vilka sidor som får en linje: valfria av `L`, `T`, `R` och `B`, för vänster, överst, höger och
nederst.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Ett tomt värde ger alla fyra sidorna. Om du inte vill ha någon, använd `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` gör hörnen runda. `DASHED` och `DOTTED` ändrar linjen, och `INVIS` döljer den.
`RADIAL` är till för [övertoningar](#table-gradientangle). Använd kommatecken för fler än en,
som i `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphviz-dokumentationen nämner bara `ROUNDED` och `RADIAL`. De andra fungerar även där.

## Färger

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Linjernas färg. En cell utan egen tar tabellens, och en tabell tar nodens. För texten, använd
[`FONT`](./html-text#font).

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

Färgen bakom tabellen eller cellen.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Övertoningar {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Med två färger i `BGCOLOR` går den ena över i den andra, från vänster till höger.
`GRADIENTANGLE` vrider det, i grader, moturs. Med `STYLE="RADIAL"` ligger den första färgen i
mitten.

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

En cell kan innehålla en bild i stället för text. `SRC` är dess adress; det som sidan om
[bilder i noder](./images) säger om den gäller även här. Text står i en egen cell: en cell med
båda är ett fel.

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

`SCALE="TRUE"` gör bilden så stor som cellen tillåter. De andra värdena är desamma som för
[`imagescale`](./images#imagescale), med samma nackdel. Utan `SCALE` gäller nodens
`imagescale`.

## Kanter till en cell {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` ger en tabell eller en cell ett namn. En kant går till den som `node:name`. Om du vill
välja sida också, lägg till ett väderstreck: `node:name:e` är dess högra sida.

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

## Länkar

### HREF och TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Gör tabellen eller cellen till en länk. `TARGET="_blank"` öppnar den i en ny flik. `TARGET`
gör ingenting utan en `HREF`.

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

### TITLE och TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Två namn på samma sak: texten som visas när du pekar på tabellen eller cellen. Den behöver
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

Använd bara en av dem. Med båda visar dot-engine `TITLE`, och Graphviz den sista.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Länkens id i SVG:n, för ett skript eller en stilmall. Det skrivs bara om det finns en `HREF`,
en `TITLE` eller en `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html#html),
licensierad under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
