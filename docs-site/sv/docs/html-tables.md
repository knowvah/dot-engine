---
description: Bygg upp en nod som en tabell
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-liknande etiketter: tabeller

En etikett mellan `<` och `>` i stället för citattecken läses som ett litet språk som ser ut
som HTML. Med en tabell i den kan en nod ha rader, kolumner och celler av olika storlek.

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

Tre saker att känna till innan du börjar:

- Ange `shape=plain`. Då är tabellen hela noden. Med andra former sitter tabellen inuti
  formen.
- Det är inte HTML. Bara de element och attribut som finns på de här sidorna existerar, och
  varje element måste stängas: `<HR/>`, inte `<HR>`.
- Namn kan skrivas med versaler eller inte. De här sidorna använder versaler.

Alla storlekar anges i punkter: 72 på en tum.

## Tabeller, rader och celler {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

En `TABLE` innehåller rader, en `TR` innehåller celler, och en `TD` innehåller text, en bild
eller en annan tabell. En cell innehåller en av dessa, inte en blandning av dem.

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

Ett annat namn på `TR`. Det är **inte** en rubrikcell, som det är i HTML. För en rubrik,
använd en `TD` med fet text.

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

## Celler som sträcker sig över flera {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Antalet kolumner eller rader som en cell täcker. En rad listar bara de celler som börjar i
den, så den andra raden här har två celler och inte tre.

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

## Linjer mellan celler

### HR och VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

En linje mellan två rader, eller mellan två celler i en rad. De syns bäst utan cellernas
ramar.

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

### ROWS och COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Samma linjer mellan alla rader, eller alla kolumner. Det enda värdet är `*`.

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

## Storlek

### En tabells storlek {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` och `HEIGHT` är det minsta utrymme tabellen tar. Den växer ändå när innehållet kräver
mer. När det kräver mindre behåller cellerna sin storlek och stannar uppe till vänster. Om du
vill göra cellerna större, ange storleken för dem.

Med `FIXEDSIZE="TRUE"` växer den inte. Det kräver både en `WIDTH` och en `HEIGHT`. Innehåll
som inte får plats sticker ut, med en varning.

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

### En cells storlek {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Samma sak för en cell. Resten av dess kolumn blir lika bred, och resten av dess rad lika hög.
En cell med `FIXEDSIZE="TRUE"` bryr sig inte om hur stort innehållet är, men fyller ändå sin
kolumn och rad.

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

## Justering

### I en cell {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Vart innehållet hamnar i en cell som är större än det.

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

Raderna i en text flyttas tillsammans, som ett block. Med `ALIGN="TEXT"` placeras varje rad
för sig över cellens hela bredd, så som dess `BR` säger.

### Textrader {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Vart raderna hamnar inom textblocket. Det gäller varje rad i cellen utom dem som slutar med en
`BR` med en egen `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### En tabell i en cell {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Vart en tabell hamnar i cellen runt den. Det fungerar bara för en tabell med
`FIXEDSIZE="TRUE"`; alla andra tabeller växer så att de fyller cellen. För en tabell som inte
ligger i en cell gör båda ingenting.

Två värden för `ALIGN` är märkliga. Med `RIGHT` ritas tabellen för bred, utanför cellens kant,
även i Graphviz. Med `LEFT` behåller den sin egen bredd här, men Graphviz ritar den lika bred
som den är hög.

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

## Utrymme

### Inuti cellerna {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Avståndet mellan en cells ram och dess innehåll. Ange det för tabellen för alla celler, eller
för en enskild cell.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Mellan cellerna {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Avståndet mellan två celler, och mellan cellerna och tabellens ram. Med `CELLSPACING="0"`
ligger cellernas ramar dikt an mot varandra.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING för en cell {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

En cell accepterar `CELLSPACING`, men det ändrar ingenting, inte i Graphviz heller. Ange det
för tabellen.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html#html),
licensierad under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
