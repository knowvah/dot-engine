---
description: Opbyg en knude som en tabel
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-lignende etiketter: tabeller

En etiket mellem `<` og `>` i stedet for anførselstegn læses som et lille sprog, der ligner
HTML. Med en tabel i kan en knude have rækker, kolonner og celler i forskellige størrelser.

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

Tre ting, du skal vide, før du begynder:

- Angiv `shape=plain`. Så er tabellen hele knuden. Med andre former sidder tabellen inden i
  formen.
- Det er ikke HTML. Kun elementerne og attributterne på disse sider findes, og hvert element
  skal lukkes: `<HR/>`, ikke `<HR>`.
- Navne kan skrives med store bogstaver eller ej. Disse sider bruger store bogstaver.

Alle størrelser er i punkter: 72 til en tomme.

## Tabeller, rækker og celler {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

En `TABLE` indeholder rækker, en `TR` indeholder celler, og en `TD` indeholder tekst, et
billede eller en anden tabel. En celle indeholder én af disse, ikke en blanding af dem.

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

Et andet navn for `TR`. Det er **ikke** en overskriftscelle, som det er i HTML. Til en
overskrift skal du bruge en `TD` med fed tekst.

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

## Celler, der spænder over flere {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Antallet af kolonner eller rækker, en celle dækker. En række opregner kun de celler, der
begynder i den, så den anden række her har to celler og ikke tre.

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

## Linjer mellem celler

### HR og VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Én linje mellem to rækker eller mellem to celler i en række. De ses bedst uden cellernes
rammer.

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

### ROWS og COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

De samme linjer mellem alle rækker eller alle kolonner. Den eneste værdi er `*`.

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

## Størrelse

### Størrelsen på en tabel {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` og `HEIGHT` er det mindste, tabellen fylder. Den vokser stadig, når dens indhold
kræver mere. Når indholdet kræver mindre, beholder cellerne deres størrelse og bliver
øverst til venstre. Vil du gøre cellerne større, så angiv størrelsen på dem.

Med `FIXEDSIZE="TRUE"` vokser den ikke. Det kræver både en `WIDTH` og en `HEIGHT`. Indhold,
der ikke kan være der, stikker ud, med en advarsel.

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

### Størrelsen på en celle {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Det samme for én celle. Resten af dens kolonne bliver lige så bred, og resten af dens række
lige så høj. En celle med `FIXEDSIZE="TRUE"` ser bort fra, hvor stort dens indhold er, men
fylder stadig sin kolonne og række.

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

### I en celle {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Hvor indholdet placeres i en celle, der er større, end det er.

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

Linjerne i en tekst flytter sig samlet, som én blok. Med `ALIGN="TEXT"` placeres hver linje
for sig over cellens fulde bredde, som dens `BR` siger.

### Tekstlinjer {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Hvor linjerne placeres inden i tekstblokken. Den gælder for hver linje i cellen undtagen
dem, der slutter med en `BR` med sin egen `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### En tabel i en celle {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Hvor en tabel placeres i cellen omkring den. Det virker kun for en tabel med
`FIXEDSIZE="TRUE"`; enhver anden tabel vokser, så den fylder cellen. På en tabel, der ikke
står i en celle, gør begge ingenting.

To værdier af `ALIGN` er mærkelige. Med `RIGHT` tegnes tabellen for bred, forbi cellens
ramme, også i Graphviz. Med `LEFT` beholder den her sin egen bredde, men Graphviz tegner
den lige så bred, som den er høj.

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

## Plads

### Inden i cellerne {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Pladsen mellem en celles ramme og dens indhold. Angiv den på tabellen for alle celler eller
på én celle.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Mellem cellerne {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Pladsen mellem to celler og mellem cellerne og tabellens ramme. Med `CELLSPACING="0"` rører
cellernes rammer hinanden.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING på en celle {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

En celle accepterer `CELLSPACING`, men den ændrer ingenting, heller ikke i Graphviz. Angiv
den på tabellen.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html#html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
