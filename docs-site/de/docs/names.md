---
description: Schreiben Sie Namen mit Leerzeichen, lange Zeichenketten und Kommentare
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Namen, Zeichenketten und Kommentare

Namen von Knoten und Werte von Attributen folgen denselben Regeln. Ein einfaches Wort kann so
stehen, wie es ist. Alles andere kommt in Anführungszeichen.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Anführungszeichen sind nie falsch. Wenn Sie nicht sicher sind oder ein Programm die Namen
schreibt, setzen Sie alle in Anführungszeichen.

## Einfache Wörter {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Buchstaben, Ziffern und `_`, aber keine Ziffer am Anfang. Buchstaben anderer Sprachen zählen
als Buchstaben.

```dot sample
digraph {
  first_step -> café
}
```

Ein Bindestrich gehört nicht dazu: `a-b` ist ein Fehler, und `"a-b"` ist ein Name.

## Zahlen {#syntax-number}

<KeywordFacts ids="syntax:number" />

Eine Zahl braucht keine Anführungszeichen. Sie darf ein Minuszeichen und einen Dezimalpunkt
haben.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Namen werden als Text verglichen, daher sind `1` und `1.0` zwei Knoten. Ein Buchstabe direkt
hinter einer Zahl trennt sie: `1a` ergibt eine Warnung und zwei Knoten, `1` und `a`.

## In Anführungszeichen {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Zwischen doppelten Anführungszeichen ist alles erlaubt. Ein Anführungszeichen darin schreiben
Sie als `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` und `"a"` sind derselbe Knoten: Die Anführungszeichen gehören nicht zum Namen. In einem
[Label](./labels#type-escstring) haben auch andere Kombinationen mit `\` eine Bedeutung.

## HTML-artig {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Ein Wert zwischen `<` und `>` wird als HTML-artiger Text gelesen. Er ist für Labels gedacht.
Siehe [Text](./html-text) und [Tabellen](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Die spitzen Klammern gehören zu dem, was er ist: `<a>` und `"a"` sind zwei Knoten.

## Lange Zeichenketten {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Es gibt zwei Wege, eine Zeichenkette auf mehrere Zeilen zu verteilen. Verbinden Sie
Zeichenketten in Anführungszeichen mit `+`, oder beenden Sie eine Zeile innerhalb der
Anführungszeichen mit `\`. Keiner von beiden fügt dem Text einen Zeilenumbruch hinzu.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Leerzeichen am Anfang der nächsten Zeile werden Teil der Zeichenkette, daher lässt sich `+`
leichter ordentlich halten.

## Kommentare für den Leser {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Wie in C und in Shell-Skripten. `//` und `#` reichen bis zum Ende der Zeile, und `/* … */`
kann beliebig lang sein.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

In Anführungszeichen sind sie einfacher Text, sodass eine Webadresse in einer Zeichenkette
unbedenklich ist.

## Kommentare in der Ausgabe {#comment}

<KeywordFacts ids="attribute:comment" />

Der Text kommt als XML-Kommentar in die SVG-Ausgabe, neben den Knoten oder die Kante. In der
Zeichnung sehen Sie ihn nicht. Er hilft Ihnen, eine Stelle in der Datei zu finden.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/lang.html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
