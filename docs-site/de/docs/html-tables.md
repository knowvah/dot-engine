---
description: Ordnen Sie einen Knoten als Tabelle an
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-artige Labels: Tabellen

Ein Label zwischen `<` und `>` statt in Anführungszeichen wird als kleine Sprache gelesen,
die wie HTML aussieht. Mit einer Tabelle darin kann ein Knoten Zeilen, Spalten und Zellen
unterschiedlicher Größe haben.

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

Drei Dinge sollten Sie vor dem Start wissen:

- Setzen Sie `shape=plain`. Dann ist die Tabelle der ganze Knoten. Bei anderen Formen sitzt
  die Tabelle innerhalb der Form.
- Es ist kein HTML. Nur die Elemente und Attribute auf diesen Seiten gibt es, und jedes
  Element muss geschlossen werden: `<HR/>`, nicht `<HR>`.
- Namen können groß oder klein geschrieben sein. Diese Seiten verwenden Großbuchstaben.

Alle Größen sind in Punkt (pt): 72 auf ein Zoll.

## Tabellen, Zeilen und Zellen {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

Eine `TABLE` enthält Zeilen, ein `TR` enthält Zellen, und ein `TD` enthält Text, ein Bild oder
eine weitere Tabelle. Eine Zelle enthält eines davon, keine Mischung.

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

Ein anderer Name für `TR`. Es ist **keine** Kopfzelle wie in HTML. Für eine Überschrift
verwenden Sie ein `TD` mit fettem Text.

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

## Zellen über mehrere Spalten oder Zeilen {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Die Anzahl der Spalten oder Zeilen, die eine Zelle bedeckt. Eine Zeile führt nur die Zellen
auf, die in ihr beginnen, daher hat die zweite Zeile hier zwei Zellen und nicht drei.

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

## Linien zwischen Zellen

### HR und VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Eine Linie zwischen zwei Zeilen oder zwischen zwei Zellen einer Zeile. Sie zeigen sich am
besten ohne die Rahmen der Zellen.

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

### ROWS und COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Dieselben Linien zwischen allen Zeilen oder allen Spalten. Der einzige Wert ist `*`.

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

## Größe

### Größe einer Tabelle {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` und `HEIGHT` sind das Mindestmaß, das die Tabelle einnimmt. Sie wächst trotzdem, wenn
ihr Inhalt mehr braucht. Braucht er weniger, behalten die Zellen ihre Größe und bleiben oben
links. Um die Zellen größer zu machen, setzen Sie die Größe bei ihnen.

Mit `FIXEDSIZE="TRUE"` wächst sie nicht. Dafür braucht es sowohl eine `WIDTH` als auch eine
`HEIGHT`. Inhalte, die nicht passen, ragen heraus, mit einer Warnung.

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

### Größe einer Zelle {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Dasselbe für eine Zelle. Der Rest ihrer Spalte wird so breit und der Rest ihrer Zeile so hoch.
Eine Zelle mit `FIXEDSIZE="TRUE"` ignoriert, wie groß ihr Inhalt ist, füllt aber trotzdem ihre
Spalte und Zeile.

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

## Ausrichtung

### In einer Zelle {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Wohin der Inhalt in einer Zelle kommt, die größer als er ist.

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

Die Zeilen eines Textes bewegen sich zusammen, als ein Block. Mit `ALIGN="TEXT"` wird jede
Zeile für sich über die volle Breite der Zelle platziert, wie ihr `BR` es sagt.

### Textzeilen {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Wohin die Zeilen innerhalb des Textblocks kommen. Es zählt für jede Zeile in der Zelle außer
denen, die in einem `BR` mit eigenem `ALIGN` enden.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Eine Tabelle in einer Zelle {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Wohin eine Tabelle in der Zelle um sie herum kommt. Das funktioniert nur bei einer Tabelle mit
`FIXEDSIZE="TRUE"`; jede andere Tabelle wächst, um die Zelle zu füllen. Bei einer Tabelle, die
nicht in einer Zelle ist, bewirken beide nichts.

Zwei Werte von `ALIGN` sind merkwürdig. Mit `RIGHT` wird die Tabelle zu breit gezeichnet, über
den Rand der Zelle hinaus, auch in Graphviz. Mit `LEFT` behält sie hier ihre eigene Breite,
aber Graphviz zeichnet sie so breit, wie sie hoch ist.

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

## Platz

### Innerhalb der Zellen {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Der Platz zwischen dem Rahmen einer Zelle und ihrem Inhalt. Setzen Sie ihn bei der Tabelle für
alle Zellen oder bei einer Zelle.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Zwischen den Zellen {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Der Platz zwischen zwei Zellen und zwischen den Zellen und dem Rahmen der Tabelle. Mit
`CELLSPACING="0"` berühren sich die Rahmen der Zellen.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING bei einer Zelle {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Eine Zelle akzeptiert `CELLSPACING`, aber es ändert nichts, auch in Graphviz nicht. Setzen Sie
es bei der Tabelle.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/shapes.html#html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
