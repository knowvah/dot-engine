---
description: Asettele solmu taulukoksi
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-tyyliset nimiöt: taulukot

Lainausmerkkien sijaan merkkien `<` ja `>` välissä oleva nimiö luetaan pienenä kielenä, joka
näyttää HTML:ltä. Kun siinä on taulukko, solmussa voi olla rivejä, sarakkeita ja erikokoisia
soluja.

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

Kolme asiaa on hyvä tietää ennen aloittamista:

- Aseta `shape=plain`. Silloin taulukko on koko solmu. Muilla muodoilla taulukko on muodon
  sisällä.
- Se ei ole HTML:ää. Vain näillä sivuilla mainitut elementit ja attribuutit ovat olemassa,
  ja jokainen elementti on suljettava: `<HR/>`, ei `<HR>`.
- Nimet voi kirjoittaa isoilla kirjaimilla tai ilman. Näillä sivuilla käytetään isoja.

Kaikki koot ovat pisteinä: 72 pistettä on tuuma.

## Taulukot, rivit ja solut {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` sisältää rivejä, `TR` sisältää soluja ja `TD` sisältää tekstiä, kuvan tai toisen
taulukon. Solussa on yksi näistä, ei niiden sekoitusta.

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

Toinen nimi elementille `TR`. Se **ei** ole otsikkosolu, kuten HTML:ssä. Otsikkoon käytä
`TD`-solua, jossa on lihavoitu teksti.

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

## Useaan sarakkeeseen tai riviin ulottuvat solut {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Niiden sarakkeiden tai rivien määrä, jotka solu kattaa. Rivillä luetellaan vain ne solut,
jotka alkavat siltä, joten tässä toisella rivillä on kaksi solua eikä kolmea.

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

## Viivat solujen välissä

### HR ja VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Yksi viiva kahden rivin tai saman rivin kahden solun välissä. Ne näkyvät parhaiten ilman
solujen reunoja.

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

Samat viivat kaikkien rivien tai kaikkien sarakkeiden väliin. Ainoa arvo on `*`.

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

## Koko

### Taulukon koko {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` ja `HEIGHT` ovat vähimmäistila, jonka taulukko vie. Se kasvaa silti, kun sen sisältö
vaatii enemmän. Kun sisältö vaatii vähemmän, solut säilyttävät kokonsa ja pysyvät vasemmassa
yläkulmassa. Jos haluat suuremmat solut, aseta koko niihin.

Arvolla `FIXEDSIZE="TRUE"` se ei kasva. Silloin tarvitaan sekä `WIDTH` että `HEIGHT`.
Sisältö, joka ei mahdu, työntyy ulos, ja tulee varoitus.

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

### Solun koko {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Sama yhdelle solulle. Sen sarakkeen muut solut tulevat yhtä leveiksi ja rivin muut yhtä
korkeiksi. Solu, jossa on `FIXEDSIZE="TRUE"`, ei välitä sisältönsä koosta, mutta täyttää
silti sarakkeensa ja rivinsä.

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

## Tasaus

### Solussa {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Mihin sisältö tulee solussa, joka on sitä suurempi.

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

Tekstin rivit siirtyvät yhdessä, yhtenä lohkona. Arvolla `ALIGN="TEXT"` jokainen rivi
sijoitetaan erikseen solun koko leveydelle niin kuin sen `BR` sanoo.

### Tekstirivit {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Mihin rivit tulevat tekstilohkon sisällä. Se koskee solun jokaista riviä paitsi niitä, jotka
päättyvät sellaiseen `BR`-elementtiin, jolla on oma `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Taulukko solussa {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Mihin taulukko tulee sitä ympäröivässä solussa. Tämä toimii vain taulukolle, jossa on
`FIXEDSIZE="TRUE"`; muut taulukot kasvavat täyttämään solun. Taulukossa, joka ei ole
solussa, kumpikaan ei tee mitään.

Kaksi `ALIGN`-arvoa on outoja. Arvolla `RIGHT` taulukko piirretään liian leveäksi, solun
reunan yli, myös Graphvizissä. Arvolla `LEFT` se säilyttää tässä oman leveytensä, mutta
Graphviz piirtää sen yhtä leveäksi kuin se on korkea.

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

## Tila

### Solujen sisällä {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Tila solun reunan ja sen sisällön välissä. Aseta se taulukkoon kaikille soluille tai yhteen
soluun.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Solujen välissä {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Tila kahden solun välissä sekä solujen ja taulukon reunan välissä. Arvolla `CELLSPACING="0"`
solujen reunat koskettavat toisiaan.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING solussa {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Solu hyväksyy `CELLSPACING`-attribuutin, mutta se ei muuta mitään, ei Graphvizissäkään. Aseta
se taulukkoon.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/shapes.html#html), jonka lisenssi
on [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
