---
description: Paigutage sõlm tabelina
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-laadsed sildid: tabelid

Silti, mis on jutumärkide asemel märkide `<` ja `>` vahel, loetakse väikese keelena, mis
näeb välja nagu HTML. Kui selles on tabel, võivad sõlmel olla read, veerud ja eri suuruses
lahtrid.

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

Kolm asja, mida enne alustamist teada:

- Määrake `shape=plain`. Siis on tabel kogu sõlm. Teiste kujude puhul on tabel kuju sees.
- See ei ole HTML. Olemas on ainult nendel lehtedel toodud elemendid ja atribuudid ning iga
  element peab olema suletud: `<HR/>`, mitte `<HR>`.
- Nimesid võib kirjutada suurte või väikeste tähtedega. Need lehed kasutavad suurtähti.

Kõik suurused on punktides: tollis on neid 72.

## Tabelid, read ja lahtrid {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` sisaldab ridu, `TR` lahtreid ning `TD` teksti, pilti või teist tabelit. Lahtris on
üks neist, mitte nende segu.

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

Elemendi `TR` teine nimi. See **ei ole** päiselahter, nagu HTML-is. Pealkirja jaoks
kasutage elementi `TD` paksus kirjas tekstiga.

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

## Mitut veergu või rida hõlmavad lahtrid {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Veergude või ridade arv, mida lahter katab. Reas loetletakse ainult selles algavad lahtrid,
seega on teises reas siin kaks lahtrit, mitte kolm.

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

## Jooned lahtrite vahel

### HR ja VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Üks joon kahe rea vahel või rea kahe lahtri vahel. Kõige paremini on need näha ilma
lahtrite ääristeta.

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

### ROWS ja COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Samad jooned kõigi ridade või kõigi veergude vahel. Ainus väärtus on `*`.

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

## Suurus

### Tabeli suurus {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` ja `HEIGHT` on vähim, mille tabel võtab. See kasvab siiski, kui sisu vajab rohkem.
Kui sisu vajab vähem, säilitavad lahtrid oma suuruse ja jäävad üles vasakule. Et lahtreid
suuremaks teha, määrake suurus neile.

Määranguga `FIXEDSIZE="TRUE"` tabel ei kasva. Selleks on vaja nii atribuuti `WIDTH` kui ka
`HEIGHT`. Sisu, mis ei mahu, ulatub välja ja antakse hoiatus.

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

### Lahtri suurus {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Sama ühe lahtri kohta. Ülejäänud veerg läheb sama laiaks ja ülejäänud rida sama kõrgeks.
Lahter määranguga `FIXEDSIZE="TRUE"` eirab oma sisu suurust, kuid täidab siiski oma veeru
ja rea.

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

## Joondamine

### Lahtris {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Kuhu sisu läheb lahtris, mis on sellest suurem.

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

Teksti read liiguvad koos ühe plokina. Määranguga `ALIGN="TEXT"` paigutatakse iga rida
eraldi kogu lahtri laiuses, nii nagu selle `BR` ütleb.

### Tekstiread {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Kuhu read lähevad tekstiploki sees. See kehtib lahtri iga rea kohta, välja arvatud need, mis
lõpevad elemendiga `BR`, millel on oma `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Tabel lahtris {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Kuhu tabel läheb seda ümbritsevas lahtris. See töötab ainult tabeliga, millel on
`FIXEDSIZE="TRUE"`; iga muu tabel kasvab lahtrit täitma. Tabelil, mis ei ole lahtris, ei
tee kumbki midagi.

Kaks atribuudi `ALIGN` väärtust on kummalised. Väärtusega `RIGHT` joonistatakse tabel liiga
laiaks, üle lahtri serva, ka Graphvizis. Väärtusega `LEFT` säilitab see siin oma laiuse,
kuid Graphviz joonistab selle sama laiaks, kui see on kõrge.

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

## Ruum

### Lahtrite sees {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Ruum lahtri äärise ja selle sisu vahel. Määrake see tabelil kõigile lahtritele või ühel
lahtril.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Lahtrite vahel {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Ruum kahe lahtri vahel ning lahtrite ja tabeli äärise vahel. Määranguga `CELLSPACING="0"`
puutuvad lahtrite äärised kokku.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING lahtril {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Lahter võtab atribuudi `CELLSPACING` vastu, kuid see ei muuda midagi, ka Graphvizis mitte.
Määrake see tabelil.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/shapes.html#html),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
