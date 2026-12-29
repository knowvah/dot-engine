---
description: Settu hnút upp sem töflu
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-leg merki: töflur

Merki milli `<` og `>` í stað gæsalappa er lesið sem lítið mál sem líkist HTML. Með töflu
í því getur hnútur haft raðir, dálka og reiti af mismunandi stærð.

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

Þrennt þarftu að vita áður en þú byrjar:

- Stilltu `shape=plain`. Þá er taflan allur hnúturinn. Með öðrum formum situr taflan inni
  í forminu.
- Þetta er ekki HTML. Aðeins einindin og eigindirnar á þessum síðum eru til og hverju
  einindi verður að loka: `<HR/>`, ekki `<HR>`.
- Nöfn mega vera með hástöfum eða ekki. Þessar síður nota hástafi.

Allar stærðir eru í punktum: 72 í tommu.

## Töflur, raðir og reitir {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` geymir raðir, `TR` geymir reiti og `TD` geymir texta, mynd eða aðra töflu. Reitur
geymir eitt af þessu, ekki blöndu.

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

Annað nafn á `TR`. Það er **ekki** fyrirsagnarreitur, eins og í HTML. Fyrir fyrirsögn
skaltu nota `TD` með feitletruðum texta.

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

## Reitir sem spanna fleiri en einn {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Fjöldi dálka eða raða sem reitur nær yfir. Röð telur aðeins upp þá reiti sem byrja í henni,
svo önnur röðin hér hefur tvo reiti en ekki þrjá.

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

## Línur milli reita

### HR og VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Ein lína milli tveggja raða, eða milli tveggja reita í röð. Þær sjást best án jaðra
reitanna.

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

Sömu línur milli allra raða, eða allra dálka. Eina gildið er `*`.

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

## Stærð

### Stærð töflu {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` og `HEIGHT` eru það minnsta sem taflan tekur. Hún stækkar samt þegar innihaldið
þarf meira. Þegar það þarf minna halda reitirnir stærð sinni og sitja efst til vinstri. Til
að stækka reitina skaltu stilla stærðina á þeim.

Með `FIXEDSIZE="TRUE"` stækkar hún ekki. Það þarf bæði `WIDTH` og `HEIGHT`. Innihald sem
rúmast ekki stendur út fyrir, með viðvörun.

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

### Stærð reits {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Það sama fyrir einn reit. Restin af dálki hans verður jafnbreið og restin af röð hans
jafnhá. Reitur með `FIXEDSIZE="TRUE"` hunsar hve stórt innihaldið er, en fyllir samt dálk
sinn og röð.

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

## Jöfnun

### Í reit {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Hvert innihaldið fer í reit sem er stærri en það.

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

Línur texta færast saman, sem ein blokk. Með `ALIGN="TEXT"` er hverri línu komið fyrir
sérstaklega yfir alla breidd reitsins, eins og `BR` hennar segir.

### Textalínur {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Hvert línurnar fara innan textablokkarinnar. Það gildir um hverja línu í reitnum nema þær
sem enda á `BR` með sitt eigið `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Tafla í reit {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Hvert tafla fer í reitnum utan um hana. Þetta virkar aðeins fyrir töflu með
`FIXEDSIZE="TRUE"`; hver önnur tafla stækkar svo hún fylli reitinn. Á töflu sem er ekki í
reit gera báðar ekkert.

Tvö gildi á `ALIGN` eru skrítin. Með `RIGHT` er taflan teiknuð of breið, út fyrir brún
reitsins, líka í Graphviz. Með `LEFT` heldur hún eigin breidd hér, en Graphviz teiknar hana
jafnbreiða og hún er há.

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

## Bil

### Inni í reitunum {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Bilið milli jaðars reits og innihalds hans. Stilltu það á töflunni fyrir alla reiti, eða á
einum reit.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Milli reitanna {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Bilið milli tveggja reita og milli reitanna og jaðars töflunnar. Með `CELLSPACING="0"`
snertast jaðrar reitanna.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING á reit {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Reitur tekur við `CELLSPACING`, en það breytir engu, ekki í Graphviz heldur. Stilltu það á
töflunni.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/shapes.html#html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
