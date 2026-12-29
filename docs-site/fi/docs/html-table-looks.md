---
description: Tyylittele taulukon solut, tee niistä linkkejä ja liitä niihin kaaria
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-tyyliset nimiöt: reunat, värit, linkit

Näin saat [taulukon](./html-tables) näyttämään haluamaltasi, ja näin kaaret ja linkit
käyttävät sen soluja.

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

Tuo ensimmäinen asetusrivi kannattaa muistaa: se antaa taulukon, jossa on yksinkertaiset
viivat.

## Reunat

### BORDER ja CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Viivojen paksuus pisteinä; `0` tarkoittaa, että viivaa ei ole. Taulukon `BORDER` on sen
ympärillä oleva viiva, ja se koskee myös soluja. Jos haluat antaa soluille toisen viivan kuin taulukolle,
käytä `CELLBORDER`-attribuuttia kaikille tai `BORDER`-attribuuttia yhdelle.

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

Mitkä sivut saavat viivan: mitkä tahansa kirjaimista `L`, `T`, `R` ja `B`, eli vasen, ylä,
oikea ja ala.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Tyhjä arvo antaa kaikki neljä sivua. Jos et halua yhtään, käytä `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` pyöristää kulmat. `DASHED` ja `DOTTED` muuttavat viivaa, ja `INVIS` piilottaa sen.
`RADIAL` on [liukuvärejä](#table-gradientangle) varten. Jos arvoja on useita, erota ne
pilkuilla, kuten `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphvizin dokumentaatio nimeää vain arvot `ROUNDED` ja `RADIAL`. Muutkin toimivat siellä.

## Värit

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Viivojen väri. Solu, jolla ei ole omaa väriä, ottaa taulukkonsa värin, ja taulukko solmunsa
värin. Tekstille käytä [`FONT`](./html-text#font)-elementtiä.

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

Taulukon tai solun taustaväri.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Liukuvärit {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Kun `BGCOLOR`-attribuutissa on kaksi väriä, toinen liukuu toiseen vasemmalta oikealle.
`GRADIENTANGLE` kääntää sitä asteina vastapäivään. Arvolla `STYLE="RADIAL"` ensimmäinen väri
on keskellä.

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

## Kuvat {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Solussa voi olla tekstin sijaan kuva. `SRC` on sen osoite; se, mitä sivulla
[Kuvat solmuissa](./images) sanotaan siitä, pätee tässäkin. Teksti tulee omaan soluunsa: solu,
jossa on molemmat, on virhe.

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

`SCALE="TRUE"` tekee kuvasta niin suuren kuin solu sallii. Muut arvot ovat samat kuin
attribuutilla [`imagescale`](./images#imagescale), samoine haittoineen. Ilman
`SCALE`-attribuuttia solmun `imagescale` ratkaisee.

## Kaaret soluun {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` antaa taulukolle tai solulle nimen. Kaari menee siihen muodossa `node:name`. Jos
haluat valita myös sivun, lisää ilmansuunta: `node:name:e` on sen oikea sivu.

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

## Linkit

### HREF ja TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Tekee taulukosta tai solusta linkin. `TARGET="_blank"` avaa sen uuteen välilehteen. `TARGET`
ei tee mitään ilman `HREF`-attribuuttia.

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

### TITLE ja TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Kaksi nimeä samalle asialle: teksti, joka tulee näkyviin, kun osoitat taulukkoa tai solua. Se
ei tarvitse `HREF`-attribuuttia.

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

Käytä vain toista niistä. Jos molemmat on annettu, dot-engine näyttää `TITLE`-arvon ja
Graphviz viimeksi kirjoitetun.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Linkin tunniste SVG:ssä, skriptiä tai tyylitiedostoa varten. Se kirjoitetaan vain, jos on
`HREF`, `TITLE` tai `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/shapes.html#html), jonka lisenssi
on [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
