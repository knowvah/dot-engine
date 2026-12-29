---
description: Sett opp en node som en tabell
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-lignende etiketter: tabeller

En etikett mellom `<` og `>` i stedet for anførselstegn leses som et lite språk som ligner
på HTML. Med en tabell i kan en node ha rader, kolonner og celler i ulike størrelser.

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

Tre ting du må vite før du begynner:

- Sett `shape=plain`. Da er tabellen hele noden. Med andre former ligger tabellen inni
  formen.
- Det er ikke HTML. Bare elementene og attributtene på disse sidene finnes, og hvert element
  må lukkes: `<HR/>`, ikke `<HR>`.
- Navnene kan skrives med store bokstaver eller ikke. Disse sidene bruker store.

Alle størrelser er i punkt: 72 per tomme.

## Tabeller, rader og celler {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

En `TABLE` inneholder rader, en `TR` inneholder celler, og en `TD` inneholder tekst, et
bilde eller en annen tabell. En celle inneholder ett av disse, ikke en blanding av dem.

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

Et annet navn på `TR`. Det er **ikke** en overskriftscelle, slik det er i HTML. Til en
overskrift bruker du en `TD` med fet tekst.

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

## Celler som spenner over flere {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Antallet kolonner eller rader som en celle dekker. En rad fører bare opp cellene som
begynner i den, så den andre raden her har to celler og ikke tre.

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

## Linjer mellom celler

### HR og VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Én linje mellom to rader, eller mellom to celler i en rad. De synes best uten rammene rundt
cellene.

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

De samme linjene mellom alle rader, eller alle kolonner. Den eneste verdien er `*`.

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

### Størrelsen på en tabell {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` og `HEIGHT` er det minste tabellen tar. Den vokser likevel når innholdet krever mer.
Når innholdet krever mindre, beholder cellene størrelsen sin og blir stående øverst til
venstre. For å gjøre cellene større setter du størrelsen på dem.

Med `FIXEDSIZE="TRUE"` vokser den ikke. Det krever både en `WIDTH` og en `HEIGHT`. Innhold
som ikke får plass, stikker utenfor, med en advarsel.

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

Det samme for én celle. Resten av kolonnen blir like bred, og resten av raden like høy. En
celle med `FIXEDSIZE="TRUE"` ser bort fra hvor stort innholdet er, men fyller likevel
kolonnen og raden sin.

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

Hvor innholdet havner i en celle som er større enn innholdet.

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

Linjene i en tekst flytter seg sammen, som én blokk. Med `ALIGN="TEXT"` plasseres hver linje
for seg over hele bredden av cellen, slik `BR` for linjen sier.

### Tekstlinjer {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Hvor linjene havner inne i tekstblokken. Den gjelder for hver linje i cellen, unntatt dem
som ender i en `BR` med en egen `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### En tabell i en celle {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Hvor en tabell havner i cellen rundt den. Dette virker bare for en tabell med
`FIXEDSIZE="TRUE"`; alle andre tabeller vokser for å fylle cellen. På en tabell som ikke er
i en celle, gjør ingen av dem noe.

To verdier av `ALIGN` er rare. Med `RIGHT` tegnes tabellen for bred, forbi cellens
kantlinje, også i Graphviz. Med `LEFT` beholder den sin egen bredde her, men Graphviz tegner
den like bred som den er høy.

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

## Plass

### Inne i cellene {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Avstanden mellom kantlinjen til en celle og innholdet. Sett den på tabellen for alle celler,
eller på én celle.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Mellom cellene {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Avstanden mellom to celler, og mellom cellene og rammen rundt tabellen. Med
`CELLSPACING="0"` berører rammene rundt cellene hverandre.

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

En celle godtar `CELLSPACING`, men den endrer ingenting, heller ikke i Graphviz. Sett den på
tabellen.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/shapes.html#html), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
