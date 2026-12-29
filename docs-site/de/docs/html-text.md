---
description: Fett, Farben und Größen in einem Label mischen
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-artige Labels: Text

Ein Label zwischen `<` und `>` statt in Anführungszeichen kann sein Aussehen von Wort zu Wort
ändern.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Worauf Sie achten sollten:

- Es sieht nur wie HTML aus. Es gibt nur die Elemente auf dieser Seite, die für
  [Tabellen](./html-tables) und [`MATH`](./math#math) für Formeln.
- Schließen Sie jedes Element: `<BR/>`, nicht `<BR>`.
- Schreiben Sie `&`, `<` und `>` im Text als `&amp;`, `&lt;` und `&gt;`.
- `\n` und andere Codes mit einem Backslash funktionieren nicht. Verwenden Sie `<BR/>`.

Nach einem Fehler wird der Knoten ohne sein Label gezeichnet, und es gibt eine Fehlermeldung.
Der Befehl `dot` von Graphviz zeichnet gar nichts.

## Fett, kursiv und Linien {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Fett, kursiv, eine Linie unter, über oder durch den Text. Sie können eines in das andere
setzen.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Tief- und hochgestellter Text {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Verschiebt den Text nach unten oder oben. Er wird nicht kleiner. Dafür setzen Sie ein `FONT`
darum.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Neue Zeilen {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` sagt, wohin die Zeile kommt, die dort **endet**. Setzen Sie also auch eines an das
Ende der letzten Zeile.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Ein Zeilenumbruch in der DOT-Datei selbst zeigt sich nicht, die Leerzeichen am Anfang der
nächsten Zeile aber schon. Rücken Sie den Text also nicht ein.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Ändert die Farbe, die Schrift oder die Größe für das, was darin steht. Was Sie weglassen,
bleibt so, wie es außen herum ist.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Kommentare {#comment}

<KeywordFacts ids="html:comment" />

Text zwischen `<!--` und `-->` wird weggelassen.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/shapes.html#html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
