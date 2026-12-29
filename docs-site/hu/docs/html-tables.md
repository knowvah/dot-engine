---
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
description: Rendezzen el egy csúcsot táblázatként
outline: [2, 3]
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-szerű címkék: táblázatok

Az idézőjelek helyett `<` és `>` között megadott címke egy HTML-re emlékeztető kis nyelvként
olvasódik. Ha táblázat van benne, a csúcsnak sorai, oszlopai és különböző méretű cellái
lehetnek.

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

Három dolgot tudni kell, mielőtt belekezd:

- Állítsa be a `shape=plain` értéket. Ekkor a táblázat az egész csúcs. Más alakzatoknál a
  táblázat az alakzat belsejében van.
- Ez nem HTML. Csak az ezeken az oldalakon szereplő elemek és attribútumok léteznek, és minden
  elemet le kell zárni: `<HR/>`, nem `<HR>`.
- A nevek nagybetűvel és kisbetűvel is írhatók. Ezek az oldalak nagybetűket használnak.

Minden méret pontban van: 72 pont egy hüvelyk.

## Táblázatok, sorok és cellák {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

A `TABLE` sorokat tartalmaz, a `TR` cellákat, a `TD` pedig szöveget, képet vagy egy másik
táblázatot. Egy cella ezek közül egyet tartalmaz, nem ezek keverékét.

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

A `TR` másik neve. **Nem** fejléccella, mint a HTML-ben. Címsorhoz használjon vastag szövegű
`TD` elemet.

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

## Átnyúló cellák {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

A cella által lefedett oszlopok vagy sorok száma. Egy sor csak a benne kezdődő cellákat sorolja
fel, ezért itt a második sorban két cella van, és nem három.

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

## Vonalak a cellák között

### HR és VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Egy vonal két sor, vagy egy sor két cellája között. A cellák szegélyei nélkül látszanak a
legjobban.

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

### ROWS és COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Ugyanezek a vonalak az összes sor, illetve az összes oszlop között. Az egyetlen érték a `*`.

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

## Méret

### Egy táblázat mérete {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

A `WIDTH` és a `HEIGHT` a legkisebb hely, amelyet a táblázat elfoglal. Ha a tartalmának több
kell, akkor is nő. Ha kevesebb kell neki, a cellák megtartják a méretüket, és a bal felső
sarokban maradnak. A cellák nagyításához a méretet rajtuk állítsa be.

`FIXEDSIZE="TRUE"` mellett nem nő. Ehhez `WIDTH` és `HEIGHT` is kell. Az el nem férő tartalom
kilóg, figyelmeztetéssel.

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

### Egy cella mérete {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Ugyanez egyetlen cellára. Az oszlopa többi része ugyanolyan széles, a sora többi része ugyanolyan
magas lesz. A `FIXEDSIZE="TRUE"` beállítású cella nem veszi figyelembe, mekkora a tartalma, de
továbbra is kitölti az oszlopát és a sorát.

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

## Igazítás

### Egy cellában {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Hova kerül a tartalom a nála nagyobb cellában.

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

A szöveg sorai együtt, egy tömbként mozognak. `ALIGN="TEXT"` esetén minden sor külön, a cella
teljes szélességében kerül a helyére, ahogy a hozzá tartozó `BR` mondja.

### Szövegsorok {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Hova kerülnek a sorok a szövegtömbön belül. A cella minden sorára érvényes, kivéve azokat,
amelyek saját `ALIGN` attribútumú `BR` elemmel végződnek.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Táblázat egy cellában {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Hova kerül a táblázat az őt körülvevő cellában. Ez csak `FIXEDSIZE="TRUE"` beállítású táblázatnál
működik; minden más táblázat úgy nő, hogy kitöltse a cellát. Cellában nem lévő táblázaton
mindkettő hatástalan.

Az `ALIGN` két értéke furcsán viselkedik. `RIGHT` esetén a táblázat túl szélesre rajzolódik, a
cella szélén túl, a Graphvizben is. `LEFT` esetén itt megtartja a saját szélességét, de a
Graphviz olyan szélesre rajzolja, amilyen magas.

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

## Hely

### A cellákon belül {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

A cella szegélye és a tartalma közötti hely. Állítsa be a táblázaton az összes cellára, vagy
egyetlen cellán.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### A cellák között {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Két cella közötti, valamint a cellák és a táblázat szegélye közötti hely. `CELLSPACING="0"` mellett
a cellák szegélyei összeérnek.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING egy cellán {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

A cella elfogadja a `CELLSPACING` attribútumot, de az semmit sem változtat, a Graphvizben sem.
A táblázaton állítsa be.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/doc/info/shapes.html#html) alapulnak, amelynek
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
