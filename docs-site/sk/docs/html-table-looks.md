---
description: Upravte vzhľad buniek tabuľky, spravte z nich odkazy a napojte na ne hrany
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Popisky v štýle HTML: ohraničenia, farby, odkazy

Ako dosiahnuť, aby [tabuľka](./html-tables) vyzerala tak, ako chcete, a ako hrany a odkazy
využívajú jej bunky.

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

Ten prvý riadok nastavení sa oplatí zapamätať: dáva tabuľku s jednoduchými čiarami.

## Ohraničenia

### BORDER a CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Hrúbka čiar v bodoch; `0` znamená žiadnu čiaru. `BORDER` tabuľky je čiara okolo nej a platí aj
pre bunky. Ak chcete bunkám dať inú čiaru než tabuľke,
použite `CELLBORDER` pre všetky alebo `BORDER` na jednej.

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

Ktoré strany dostanú čiaru: ľubovoľné z `L`, `T`, `R` a `B`, teda ľavá, horná, pravá a dolná.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Prázdna hodnota dáva všetky štyri strany. Ak nechcete žiadnu, použite `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` zaoblí rohy. `DASHED` a `DOTTED` menia čiaru a
`INVIS` ju skryje. `RADIAL` je pre [prechody](#table-gradientangle). Viac hodnôt oddeľte
čiarkami, ako v `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Dokumentácia Graphvizu uvádza len `ROUNDED` a `RADIAL`. Ostatné tam fungujú tiež.

## Farby

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Farba čiar. Bunka bez nej preberá farbu svojej tabuľky a tabuľka farbu svojho uzla. Pre text
použite
[`FONT`](./html-text#font).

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

Farba za tabuľkou alebo bunkou.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Prechody {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

S dvoma farbami v `BGCOLOR` prechádza jedna do druhej, zľava doprava.
`GRADIENTANGLE` to otočí o daný počet stupňov proti smeru hodinových ručičiek. So
`STYLE="RADIAL"` je prvá farba v strede.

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

Bunka môže namiesto textu obsahovať obrázok. `SRC` je jeho adresa; to, čo o nej hovorí stránka
[Obrázky v uzloch](./images), platí aj tu. Text patrí do vlastnej bunky: bunka s oboma je chyba.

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

`SCALE="TRUE"` zväčší obrázok, koľko bunka dovolí. Ostatné hodnoty sú tie ako pri
[`imagescale`](./images#imagescale), s rovnakou nevýhodou. Bez
`SCALE` platí `imagescale` uzla.

## Hrany k bunke {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` dáva tabuľke alebo bunke názov. Hrana k nej vedie ako `node:name`. Ak chcete vybrať aj
stranu, pridajte smer: `node:name:e` je jej pravá strana.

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

Urobí z tabuľky alebo bunky odkaz. `TARGET="_blank"` ho otvorí na novej karte.
`TARGET` bez `HREF` nerobí nič.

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

Dva názvy pre jednu vec: text, ktorý sa objaví, keď ukážete na tabuľku alebo bunku. Nepotrebuje
`HREF`.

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

Použite len jeden z nich. Keď sú oba, dot-engine zobrazí `TITLE` a Graphviz ten posledný.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Identifikátor (id) odkazu v SVG, pre skript alebo šablónu štýlov. Zapíše sa len vtedy, keď
existuje `HREF`, `TITLE` alebo `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/shapes.html#html), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
