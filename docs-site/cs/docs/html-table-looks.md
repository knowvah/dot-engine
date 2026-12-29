---
description: Upravte vzhled buněk tabulky, udělejte z nich odkazy a veďte k nim hrany
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Popisky ve stylu HTML: ohraničení, barvy, odkazy

Jak dát [tabulce](./html-tables) takový vzhled, jaký chcete, a jak hrany a odkazy používají
její buňky.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

Tento první řádek nastavení stojí za zapamatování: dá tabulku s jednoduchými čarami.

## Ohraničení

### BORDER a CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Tloušťka čar v bodech; `0` znamená žádnou čáru. `BORDER` tabulky je čára kolem ní a platí
také pro buňky. Chcete-li buňkám dát jinou čáru než tabulce,
použijte `CELLBORDER` pro všechny, nebo `BORDER` na jedné.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

Které strany dostanou čáru: libovolné z `L`, `T`, `R` a `B`, tedy vlevo, nahoře, vpravo a
dole.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Prázdná hodnota dá všechny čtyři strany. Pro žádnou použijte `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` zaoblí rohy. `DASHED` a `DOTTED` změní čáru a `INVIS` ji skryje. `RADIAL` je pro
[přechody](#table-gradientangle). Chcete-li jich víc, oddělte je čárkami, jako v
`"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Dokumentace Graphvizu jmenuje jen `ROUNDED` a `RADIAL`. Ostatní tam fungují také.

## Barvy

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Barva čar. Buňka bez ní přebírá barvu své tabulky a tabulka barvu svého uzlu. Pro text
použijte [`FONT`](./html-text#font).

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

Barva za tabulkou nebo buňkou.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Přechody {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Se dvěma barvami v `BGCOLOR` přechází jedna v druhou zleva doprava. `GRADIENTANGLE` přechod
otočí, ve stupních, proti směru hodinových ručiček. Se `STYLE="RADIAL"` je první barva ve
středu.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## Obrázky {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Buňka může místo textu obsahovat obrázek. `SRC` je jeho adresa; co o ní říká stránka o
[obrázcích v uzlech](./images), platí i zde. Text patří do vlastní buňky: buňka s obojím je
chyba.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` udělá obrázek tak velký, jak buňka dovolí. Ostatní hodnoty jsou stejné jako
u [`imagescale`](./images#imagescale), se stejnou nevýhodou. Bez `SCALE` platí `imagescale`
uzlu.

## Hrany k buňce {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` dá tabulce nebo buňce název. Hrana k ní směřuje jako `node:name`. Chcete-li vybrat i
stranu, přidejte směr: `node:name:e` je její pravá strana.

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## Odkazy

### HREF a TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Udělá z tabulky nebo buňky odkaz. `TARGET="_blank"` ho otevře v nové kartě. `TARGET` bez
`HREF` nedělá nic.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE a TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Dva názvy pro jednu věc: text, který se objeví, když najedete na tabulku nebo buňku.
Nepotřebuje `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

Použijte jen jeden z nich. S oběma dot-engine ukáže `TITLE` a Graphviz ten poslední.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Identifikátor odkazu v SVG pro skript nebo šablonu stylů. Zapíše se jen tehdy, když existuje
`HREF`, `TITLE` nebo `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/shapes.html#html), dostupné pod
licencí [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
