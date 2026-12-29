---
description: Rozložte uzol ako tabuľku
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Popisky v štýle HTML: tabuľky

Popisok medzi `<` a `>` namiesto úvodzoviek sa číta ako malý jazyk, ktorý vyzerá ako HTML.
S tabuľkou v ňom môže mať uzol riadky, stĺpce a bunky rôznych veľkostí.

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

Tri veci, ktoré treba vedieť, než začnete:

- Nastavte `shape=plain`. Potom je tabuľka celým uzlom. Pri iných tvaroch tabuľka sedí vnútri
  tvaru.
- Nie je to HTML. Existujú len prvky a atribúty z týchto stránok a každý prvok musí byť
  uzavretý: `<HR/>`, nie `<HR>`.
- Názvy môžu byť napísané veľkými písmenami aj nie. Tieto stránky používajú veľké.

Všetky veľkosti sú v bodoch: 72 na palec.

## Tabuľky, riadky a bunky {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` obsahuje riadky, `TR` obsahuje bunky a `TD` obsahuje text, obrázok alebo ďalšiu tabuľku.
Bunka obsahuje jednu z týchto vecí, nie ich zmes.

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

Iný názov pre `TR`. **Nie** je to bunka hlavičky, ako v HTML. Pre nadpis použite `TD` s hrubým
textom.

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

## Bunky cez viac stĺpcov či riadkov {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Počet stĺpcov alebo riadkov, ktoré bunka zaberá. Riadok uvádza len bunky, ktoré sa v ňom
začínajú, takže druhý riadok tu má dve bunky, a nie tri.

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

## Čiary medzi bunkami

### HR a VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Jedna čiara medzi dvoma riadkami alebo medzi dvoma bunkami riadka. Najlepšie ich vidno bez
ohraničení buniek.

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

### ROWS a COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Rovnaké čiary medzi všetkými riadkami alebo všetkými stĺpcami. Jediná hodnota je `*`.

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

## Veľkosť

### Veľkosť tabuľky {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` a `HEIGHT` sú najmenšie rozmery, ktoré tabuľka zaberie. Aj tak sa zväčší, keď jej obsah
potrebuje viac. Keď potrebuje menej, bunky si zachovajú veľkosť a zostanú vľavo hore. Ak chcete
bunky zväčšiť, nastavte veľkosť im.

S `FIXEDSIZE="TRUE"` sa nezväčšuje. Na to treba `WIDTH` aj
`HEIGHT`. Obsah, ktorý sa nezmestí, prečnieva a zobrazí sa varovanie.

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

### Veľkosť bunky {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

To isté pre jednu bunku. Zvyšok jej stĺpca bude rovnako široký a zvyšok jej riadka rovnako
vysoký. Bunka s `FIXEDSIZE="TRUE"` ignoruje veľkosť svojho obsahu, ale stále vyplní svoj stĺpec
a riadok.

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

## Zarovnanie

### V bunke {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Kam pôjde obsah v bunke, ktorá je väčšia než on.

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

Riadky textu sa posúvajú spolu, ako jeden blok. S `ALIGN="TEXT"` sa každý riadok umiestňuje
samostatne v celej šírke bunky, ako hovorí jeho `BR`.

### Riadky textu {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Kam pôjdu riadky vnútri bloku textu. Platí pre každý riadok v bunke okrem tých, ktoré sa končia
na `BR` s vlastným `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Tabuľka v bunke {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Kam pôjde tabuľka v bunke okolo nej. Funguje to len pre tabuľku s
`FIXEDSIZE="TRUE"`; každá iná tabuľka sa zväčší, aby bunku vyplnila. Na tabuľke, ktorá nie je
v bunke, nerobí ani jeden z nich nič.

Dve hodnoty `ALIGN` sú čudné. S `RIGHT` sa tabuľka nakreslí priširoká, za okraj bunky, aj
v Graphvize. S `LEFT` si tu zachová vlastnú šírku, ale Graphviz ju nakreslí takú širokú, aká je
vysoká.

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

## Miesto

### Vnútri buniek {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Miesto medzi ohraničením bunky a jej obsahom. Nastavte ho na tabuľke pre všetky bunky, alebo na
jednej bunke.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Medzi bunkami {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Miesto medzi dvoma bunkami a medzi bunkami a ohraničením tabuľky. S `CELLSPACING="0"` sa
ohraničenia buniek dotýkajú.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING na bunke {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Bunka `CELLSPACING` prijíma, ale nič sa tým nezmení, ani v Graphvize. Nastavte ho na tabuľke.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/shapes.html#html), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
