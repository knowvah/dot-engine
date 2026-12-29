---
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
description: Formázza egy táblázat celláit, tegye őket hivatkozássá, és kössön hozzájuk éleket
outline: [2, 3]
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-szerű címkék: szegélyek, színek, hivatkozások

Hogyan lehet egy [táblázatot](./html-tables) a kívánt megjelenésűvé tenni, és hogyan használják
a celláit az élek és a hivatkozások.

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

A beállításoknak ezt az első sorát érdemes megjegyezni: egyszeres vonalú táblázatot ad.

## Szegélyek

### BORDER és CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

A vonalak vastagsága pontban; a `0` azt jelenti, hogy nincs vonal. A táblázat `BORDER`
attribútuma a körülötte lévő vonal, és a cellákra is érvényes. Ha a celláknak a táblázatétól
eltérő vonalat akar adni, használja mindegyikre a `CELLBORDER`, egyre pedig a `BORDER`
attribútumot.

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

Mely oldalak kapnak vonalat: az `L`, a `T`, az `R` és a `B` bármelyike, azaz bal, felső, jobb és
alsó.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Az üres érték mind a négy oldalt adja. Ha egyet sem akar, használja a `BORDER="0"` beállítást.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

A `ROUNDED` lekerekíti a sarkokat. A `DASHED` és a `DOTTED` a vonalat változtatja meg, az
`INVIS` pedig elrejti. A `RADIAL` a [színátmenetekhez](#table-gradientangle) való. Egynél több
értéket vesszővel válasszon el, mint a `"ROUNDED,DASHED"` esetében.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

A Graphviz dokumentációja csak a `ROUNDED` és a `RADIAL` értéket nevezi meg. A többi ott is
működik.

## Színek

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

A vonalak színe. A szín nélküli cella a táblázatáét, a szín nélküli táblázat a csúcsáét veszi
át. A szöveghez használja a [`FONT`](./html-text#font) elemet.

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

A táblázat vagy a cella mögötti szín.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Színátmenetek {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Ha a `BGCOLOR` két színt tartalmaz, az egyik átmegy a másikba, balról jobbra. A
`GRADIENTANGLE` ezt elforgatja, fokban, az óramutató járásával ellentétesen. `STYLE="RADIAL"`
esetén az első szín középen van.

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

## Képek {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

A cella szöveg helyett képet is tartalmazhat. Az `SRC` a kép címe; amit a
[képek csúcsokban](./images) oldal erről mond, itt is igaz. A szöveg külön cellába kerül: az a
cella, amely mindkettőt tartalmazza, hiba.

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

A `SCALE="TRUE"` akkorára veszi a képet, amekkorát a cella enged. A többi érték megegyezik az
[`imagescale`](./images#imagescale) értékeivel, ugyanazzal a hátránnyal. `SCALE` nélkül a csúcs
`imagescale` attribútuma számít.

## Élek egy cellához {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

A `PORT` nevet ad egy táblázatnak vagy cellának. Az él `node:name` alakban vezet hozzá. Ha az
oldalt is ki akarja választani, adjon hozzá irányt: a `node:name:e` a jobb oldala.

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

## Hivatkozások

### HREF és TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Hivatkozássá teszi a táblázatot vagy a cellát. A `TARGET="_blank"` új lapon nyitja meg. A
`TARGET` `HREF` nélkül hatástalan.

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

### TITLE és TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Két név egy dologra: arra a szövegre, amely akkor jelenik meg, amikor az egérmutatót a táblázat
vagy a cella fölé viszi. Nem kell hozzá `HREF`.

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

Csak az egyiket használja. Ha mindkettő megvan, a dot-engine a `TITLE` értékét mutatja, a
Graphviz pedig az utolsót.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

A hivatkozás azonosítója az SVG-ben, egy szkript vagy stíluslap számára. Csak akkor íródik ki,
ha van `HREF`, `TITLE` vagy `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/doc/info/shapes.html#html) alapulnak, amelynek
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
