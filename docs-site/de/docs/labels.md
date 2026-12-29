---
description: Schreiben Sie den Text eines Knotens, einer Kante oder eines Graphen
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Labels

Ein Label ist der Text, den Sie sehen. Ein Knoten zeigt seinen Namen, bis Sie ihm eines
geben. Kanten, Cluster und der Graph haben kein eigenes.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

So können Knoten kurze Namen haben, die leicht zu schreiben sind, und lange Labels.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Den Text gibt es in einer von zwei Formen. In Anführungszeichen ist er einfacher Text, mit den
unten beschriebenen Codes. Zwischen `<` und `>` ist er [HTML-artig](./html-text), und Teile
davon können fett sein oder eine andere Farbe haben.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` lässt den Knoten leer. In einem [Record](./records) teilt das Label den Knoten
außerdem in Felder.

## Neue Zeilen {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Es gibt drei Codes für eine neue Zeile. Sie sagen auch, wohin die Zeile kommt, die dort
**endet**: `\n` in die Mitte, `\l` nach links und `\r` nach rechts.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Für Text, der ganz links steht, beenden Sie auch die letzte Zeile mit `\l`. Ohne das steht
die letzte Zeile in der Mitte.

Text wird nie für Sie in Zeilen umbrochen. Ein langes Label ergibt einen breiten Knoten.

## Namen im Text {#type-escstring}

<KeywordFacts ids="type:escString" />

Manche Codes stehen für einen Namen. Setzen Sie ein solches Label einmal, für alle Knoten
oder Kanten, und jedes zeigt seinen eigenen. In Labels und Links funktionieren sie so, wie sie
sind; in einem Tooltip schreiben Sie zwei Backslashes. Zeigen Sie mit dem Mauszeiger auf einen
Knoten, um seinen Tooltip zu sehen.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Um einen Backslash zu schreiben, verwenden Sie zwei: `"C:\\temp"`.

## \N, \G und \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` ist der Name des Knotens. Es funktioniert nur bei Knoten.
- `\G` ist der Name des Graphen oder des Clusters, zu dem ein Label gehört.
- `\L` ist das Label selbst. Es ist für Links und Tooltips gedacht, nicht für Labels.

In einem [Tooltip](./links#tooltip) brauchen diese Codes und `\E`, `\T` und `\H` zwei
Backslashes: `\\N`. Mit einem erhalten Sie nur den Buchstaben. Das ist auch in Graphviz so.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T und \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Für Kanten: `\T` ist der Name des Knotens am Ende, `\H` der am Kopf, und `\E` ist beides, mit
dem Operator dazwischen.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Sonderzeichen {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Sie können jedes Zeichen so tippen, wie es ist. Oder Sie schreiben es wie in HTML, mit Namen
oder Nummer: `&eacute;`, `&#945;`, `&#x3b1;`. Ein Name, den es nicht gibt, bleibt so, wie Sie
ihn geschrieben haben.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Sagt, wovon aus `\l` und `\r` messen. Standardmäßig ist das der Rand des Knotens. Mit `true`
ist es die breiteste Zeile des Textes, sodass die Zeilen zusammenbleiben.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Die Graphviz-Dokumentation nennt es auch für Kanten, Cluster und den Graphen. Dort bewirkt es
nichts.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attr-types/escString/), lizenziert unter
der [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
