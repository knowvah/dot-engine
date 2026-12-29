---
description: Maak van een knoop een tabel
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-achtige labels: tabellen

Een label tussen `<` en `>` in plaats van aanhalingstekens wordt gelezen als een kleine taal
die op HTML lijkt. Met een tabel erin kan een knoop rijen, kolommen en cellen van
verschillende grootte hebben.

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

Drie dingen om te weten voordat u begint:

- Stel `shape=plain` in. Dan is de tabel de hele knoop. Met andere vormen zit de tabel binnen
  de vorm.
- Het is geen HTML. Alleen de elementen en attributen op deze pagina's bestaan, en elk element
  moet worden gesloten: `<HR/>`, niet `<HR>`.
- Namen mogen wel of niet in hoofdletters. Deze pagina's gebruiken hoofdletters.

Alle groottes zijn in punten: 72 in een inch.

## Tabellen, rijen en cellen {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

Een `TABLE` bevat rijen, een `TR` bevat cellen, en een `TD` bevat tekst, een afbeelding of een
andere tabel. Een cel bevat een van deze, geen mengsel ervan.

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

Een andere naam voor `TR`. Het is **geen** kopcel, zoals in HTML. Gebruik voor een kop een
`TD` met vette tekst.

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

## Cellen die meerdere beslaan {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Het aantal kolommen of rijen dat een cel beslaat. Een rij vermeldt alleen de cellen die erin
beginnen, dus de tweede rij hier heeft twee cellen en niet drie.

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

## Lijnen tussen cellen

### HR en VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Eén lijn tussen twee rijen, of tussen twee cellen van een rij. Ze zijn het best te zien zonder
de randen van de cellen.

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

### ROWS en COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Dezelfde lijnen tussen alle rijen, of alle kolommen. De enige waarde is `*`.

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

## Grootte

### Grootte van een tabel {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` en `HEIGHT` zijn het minste dat de tabel inneemt. Ze groeit toch wanneer haar inhoud
meer nodig heeft. Wanneer die minder nodig heeft, houden de cellen hun grootte en blijven ze
linksboven. Om de cellen groter te maken, stelt u de grootte op de cellen in.

Met `FIXEDSIZE="TRUE"` groeit ze niet. Daarvoor zijn zowel een `WIDTH` als een `HEIGHT` nodig.
Inhoud die niet past, steekt uit, met een waarschuwing.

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

### Grootte van een cel {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Hetzelfde voor één cel. De rest van haar kolom wordt even breed, en de rest van haar rij even
hoog. Een cel met `FIXEDSIZE="TRUE"` negeert hoe groot haar inhoud is, maar vult nog steeds
haar kolom en rij.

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

## Uitlijning

### In een cel {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Waar de inhoud komt in een cel die groter is dan die inhoud.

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

De regels van een tekst bewegen samen, als één blok. Met `ALIGN="TEXT"` wordt elke regel apart
geplaatst over de volle breedte van de cel, zoals zijn `BR` zegt.

### Regels tekst {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Waar de regels binnen het tekstblok komen. Het geldt voor elke regel in de cel behalve voor
regels die eindigen op een `BR` met een eigen `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Een tabel in een cel {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Waar een tabel komt in de cel eromheen. Dit werkt alleen voor een tabel met
`FIXEDSIZE="TRUE"`; elke andere tabel groeit om de cel te vullen. Op een tabel die niet in een
cel staat, doen beide niets.

Twee waarden van `ALIGN` zijn vreemd. Met `RIGHT` wordt de tabel te breed getekend, voorbij de
rand van de cel, ook in Graphviz. Met `LEFT` houdt ze hier haar eigen breedte, maar Graphviz
tekent haar even breed als ze hoog is.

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

## Ruimte

### Binnen de cellen {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

De ruimte tussen de rand van een cel en haar inhoud. Stel het in op de tabel voor alle cellen,
of op één cel.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Tussen de cellen {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

De ruimte tussen twee cellen, en tussen de cellen en de rand van de tabel. Met
`CELLSPACING="0"` raken de randen van de cellen elkaar.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING op een cel {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Een cel accepteert `CELLSPACING`, maar het verandert niets, ook in Graphviz niet. Stel het op
de tabel in.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/shapes.html#html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
