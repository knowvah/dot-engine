---
description: Maak de cellen van een tabel op, link ze en verbind kanten ermee
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-achtige labels: randen, kleuren, links

Hoe u een [tabel](./html-tables) eruit laat zien zoals u wilt, en hoe kanten en links haar
cellen gebruiken.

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

Die eerste regel met instellingen is het onthouden waard: die geeft een tabel met enkele
lijnen.

## Randen

### BORDER en CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

De dikte van de lijnen, in punten; `0` is geen lijn. `BORDER` van een tabel is de lijn
eromheen, en geldt ook voor de cellen. Om de cellen een andere lijn te geven dan de tabel,
gebruikt u `CELLBORDER` voor allemaal, of `BORDER` op één.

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

Welke zijden een lijn krijgen: een of meer van `L`, `T`, `R` en `B`, voor links, boven,
rechts en onder.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Een lege waarde geeft alle vier de zijden. Gebruik voor geen enkele `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` maakt de hoeken rond. `DASHED` en `DOTTED` veranderen de lijn, en `INVIS` verbergt
die. `RADIAL` is voor [kleurverlopen](#table-gradientangle). Gebruik komma's voor meer dan
één, zoals in `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

De Graphviz-documentatie noemt alleen `ROUNDED` en `RADIAL`. De andere werken daar ook.

## Kleuren

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

De kleur van de lijnen. Een cel zonder kleur neemt die van haar tabel over, en een tabel die
van haar knoop. Gebruik voor de tekst [`FONT`](./html-text#font).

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

De kleur achter de tabel of de cel.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Kleurverlopen {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Met twee kleuren in `BGCOLOR` loopt de ene in de andere over, van links naar rechts.
`GRADIENTANGLE` draait dat, in graden, tegen de klok in. Met `STYLE="RADIAL"` staat de eerste
kleur in het midden.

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

## Afbeeldingen {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Een cel kan een afbeelding bevatten in plaats van tekst. `SRC` is het adres ervan; wat de
pagina over [afbeeldingen in knopen](./images) daarover zegt, geldt hier ook. Tekst komt in
een eigen cel: een cel met beide is een fout.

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

`SCALE="TRUE"` maakt de afbeelding zo groot als de cel toelaat. De andere waarden zijn die van
[`imagescale`](./images#imagescale), met hetzelfde nadeel. Zonder `SCALE` telt het
`imagescale` van de knoop.

## Kanten naar een cel {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` geeft een tabel of een cel een naam. Een kant gaat erheen als `node:name`. Om ook de
zijde te kiezen, voegt u een richting toe: `node:name:e` is de rechterzijde.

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

## Links

### HREF en TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Maakt van de tabel of de cel een link. `TARGET="_blank"` opent die in een nieuw tabblad.
`TARGET` doet niets zonder `HREF`.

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

### TITLE en TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Twee namen voor één ding: de tekst die verschijnt wanneer u de tabel of de cel aanwijst. Er is
geen `HREF` voor nodig.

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

Gebruik er maar een van. Met beide toont dot-engine `TITLE`, en Graphviz de laatste.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Het id van de link in de SVG, voor een script of een stylesheet. Het wordt alleen geschreven
als er een `HREF`, een `TITLE` of een `TOOLTIP` is.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/shapes.html#html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
