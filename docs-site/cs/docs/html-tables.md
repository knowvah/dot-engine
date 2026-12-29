---
description: Uspořádejte uzel jako tabulku
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Popisky ve stylu HTML: tabulky

Popisek mezi `<` a `>` místo uvozovek se čte jako malý jazyk, který vypadá jako HTML. S
tabulkou v něm může mít uzel řádky, sloupce a buňky různých velikostí.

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

Než začnete, je třeba vědět tři věci:

- Nastavte `shape=plain`. Pak je celým uzlem tabulka. U jiných tvarů tabulka leží uvnitř
  tvaru.
- Není to HTML. Existují jen prvky a atributy z těchto stránek a každý prvek musí být
  uzavřen: `<HR/>`, ne `<HR>`.
- Názvy mohou být psány velkými písmeny, i ne. Tyto stránky používají velká.

Všechny velikosti jsou v bodech: 72 na palec.

## Tabulky, řádky a buňky {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` obsahuje řádky, `TR` obsahuje buňky a `TD` obsahuje text, obrázek nebo jinou
tabulku. Buňka obsahuje jedno z toho, ne jejich směs.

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

Jiný název pro `TR`. **Není** to buňka záhlaví, jako je v HTML. Pro nadpis použijte `TD` s
tučným textem.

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

## Buňky přes více řádků a sloupců {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Počet sloupců nebo řádků, které buňka zabírá. Řádek uvádí jen buňky, které v něm začínají,
takže druhý řádek zde má dvě buňky, a ne tři.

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

## Čáry mezi buňkami

### HR a VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Jedna čára mezi dvěma řádky, nebo mezi dvěma buňkami řádku. Nejlépe jsou vidět bez
ohraničení buněk.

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

Tytéž čáry mezi všemi řádky nebo všemi sloupci. Jediná hodnota je `*`.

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

## Velikost

### Velikost tabulky {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` a `HEIGHT` jsou nejméně, kolik tabulka zabere. Stále roste, když její obsah
potřebuje víc. Když potřebuje méně, buňky si zachovají velikost a zůstanou vlevo nahoře.
Chcete-li buňky větší, nastavte velikost jim.

S `FIXEDSIZE="TRUE"` neroste. K tomu je potřeba `WIDTH` i `HEIGHT`. Obsah, který se
nevejde, přečnívá a objeví se varování.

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

### Velikost buňky {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Totéž pro jednu buňku. Zbytek jejího sloupce bude stejně široký a zbytek jejího řádku
stejně vysoký. Buňka s `FIXEDSIZE="TRUE"` nehledí na to, jak velký je její obsah, ale stále
vyplní svůj sloupec a řádek.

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

## Zarovnání

### V buňce {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Kam se umístí obsah v buňce, která je větší než on.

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

Řádky textu se posouvají společně, jako jeden blok. S `ALIGN="TEXT"` se každý řádek umístí
samostatně přes celou šířku buňky, jak říká jeho `BR`.

### Řádky textu {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Kam se umístí řádky uvnitř bloku textu. Platí pro každý řádek v buňce kromě těch, které
končí `BR` s vlastním `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Tabulka v buňce {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Kam se tabulka umístí v buňce kolem ní. Funguje to jen u tabulky s `FIXEDSIZE="TRUE"`;
každá jiná tabulka roste, aby buňku vyplnila. U tabulky, která není v buňce, nedělá ani
jeden nic.

Dvě hodnoty `ALIGN` se chovají podivně. S `RIGHT` se tabulka nakreslí příliš široká, za
okraj buňky, i v Graphvizu. S `LEFT` si zde zachová vlastní šířku, ale Graphviz ji nakreslí
tak širokou, jak je vysoká.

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

## Místo

### Uvnitř buněk {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Místo mezi ohraničením buňky a jejím obsahem. Nastavte ho na tabulce pro všechny buňky,
nebo na jedné buňce.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Mezi buňkami {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Místo mezi dvěma buňkami a mezi buňkami a ohraničením tabulky. S `CELLSPACING="0"` se
ohraničení buněk dotýkají.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING na buňce {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Buňka přijímá `CELLSPACING`, ale nic tím nezmění, ani v Graphvizu. Nastavte ho na tabulce.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/shapes.html#html), dostupné pod
licencí [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
