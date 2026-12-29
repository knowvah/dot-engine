---
description: Zellen einer Tabelle gestalten, verlinken und Kanten mit ihnen verbinden
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-artige Labels: Rahmen, Farben, Links

Wie Sie eine [Tabelle](./html-tables) so aussehen lassen, wie Sie wollen, und wie Kanten und
Links ihre Zellen verwenden.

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

Diese erste Zeile von Einstellungen ist es wert, sie sich zu merken: Sie ergibt eine Tabelle
mit einfachen Linien.

## Rahmen

### BORDER und CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Die Dicke der Linien, in Punkt (pt); `0` ist keine Linie. `BORDER` einer Tabelle ist die Linie
um sie herum und zählt auch für die Zellen. Um den Zellen eine andere Linie als der Tabelle zu
geben, verwenden Sie `CELLBORDER` für alle oder `BORDER` bei einer.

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

Welche Seiten eine Linie bekommen: beliebige von `L`, `T`, `R` und `B`, für links, oben,
rechts und unten.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Ein leerer Wert ergibt alle vier Seiten. Für keine verwenden Sie `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` macht die Ecken rund. `DASHED` und `DOTTED` ändern die Linie, und `INVIS` blendet
sie aus. `RADIAL` ist für [Farbverläufe](#table-gradientangle). Verwenden Sie Kommas für mehr
als einen, wie in `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Die Graphviz-Dokumentation nennt nur `ROUNDED` und `RADIAL`. Die anderen funktionieren dort
auch.

## Farben

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Die Farbe der Linien. Eine Zelle ohne eine nimmt die ihrer Tabelle und eine Tabelle die ihres
Knotens. Für den Text verwenden Sie [`FONT`](./html-text#font).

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

Die Farbe hinter der Tabelle oder der Zelle.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Farbverläufe {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Mit zwei Farben in `BGCOLOR` läuft die eine in die andere, von links nach rechts.
`GRADIENTANGLE` dreht das, in Grad, gegen den Uhrzeigersinn. Mit `STYLE="RADIAL"` ist die
erste Farbe in der Mitte.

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

## Bilder {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Eine Zelle kann ein Bild statt Text enthalten. `SRC` ist seine Adresse; was die Seite über
[Bilder in Knoten](./images) dazu sagt, gilt auch hier. Text kommt in eine eigene Zelle: Eine
Zelle mit beidem ist ein Fehler.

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

`SCALE="TRUE"` macht das Bild so groß, wie die Zelle es erlaubt. Die anderen Werte sind die
von [`imagescale`](./images#imagescale), mit demselben Nachteil. Ohne `SCALE` zählt das
`imagescale` des Knotens.

## Kanten zu einer Zelle {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` gibt einer Tabelle oder einer Zelle einen Namen. Eine Kante geht als `node:name`
dorthin. Um auch die Seite zu wählen, fügen Sie eine Richtung an: `node:name:e` ist ihre
rechte Seite.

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

### HREF und TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Macht die Tabelle oder die Zelle zu einem Link. `TARGET="_blank"` öffnet ihn in einem neuen
Tab. `TARGET` bewirkt ohne ein `HREF` nichts.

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

### TITLE und TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Zwei Namen für eine Sache: der Text, der erscheint, wenn Sie mit dem Mauszeiger auf die
Tabelle oder die Zelle zeigen. Er braucht kein `HREF`.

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

Verwenden Sie nur eines davon. Bei beiden zeigt dot-engine `TITLE`, und Graphviz das letzte.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Die ID des Links in der SVG-Ausgabe, für ein Skript oder ein Stylesheet. Sie wird nur
geschrieben, wenn es ein `HREF`, ein `TITLE` oder ein `TOOLTIP` gibt.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/shapes.html#html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
