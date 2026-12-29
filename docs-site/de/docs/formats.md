---
description: Positionen und Zeichenschritte als Text erhalten
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Datenformate

Neben SVG schreibt dot-engine Formate für andere Programme. Wie Sie eines im Code wählen,
steht auf der Seite [In andere Formate rendern](/de/guide/render-formats). In JavaScript
brauchen Sie sie selten: [`getLayout`](/de/guide/geometry) gibt Ihnen die Positionen als
Objekt.

Die Beispiele auf dieser Seite sind die Ausgabe für diesen Graphen:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Der Graph selbst, mit den hinzugefügten Positionen und Größen. Sie können ihn mit der
Layout-Engine [`nop`](./positions#nop) erneut zeichnen. Was die hinzugefügten Attribute
bedeuten, steht auf der Seite [Was das Layout schreibt](./results).

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

Dasselbe wie `dot`, mit den Schritten zum Zeichnen jedes Elements, für Programme, die selbst
zeichnen. [Eigenes Rendering mit xdot-Zeichenoperationen](/de/guide/xdot-drawops) zeigt, wie
Sie sie lesen, und [In den Hintergrund zeichnen](./background#type-xdot), was die Buchstaben
bedeuten.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Für ein älteres Programm, das `xdot` liest. Mit `1.2` werden zum Beispiel Farbverläufe als
einfache Farben geschrieben.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json und json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Derselbe Inhalt als JSON. `json` hat die Zeichenschritte von `xdot`, `json0` lässt sie weg.
Die Namen darin können in einer anderen Reihenfolge stehen als in Graphviz.

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain und plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Eine Zeile für jedes Element, mit einem kleinen Skript leicht zu lesen. Die Zahlen sind in
Zoll. `plain-ext` gibt außerdem die [Ports](./ports) der Kanten an.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Die Zeilen sind:

- `graph` scale width height
- `node` name x y width height label style shape color fillcolor
- `edge` tail head n x₁ y₁ … xₙ yₙ [label x y] style color
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Wo die Ausgabe von `dot` und `xdot` lange Texte umbricht, in Zeichen. `0` heißt, dass sie es
nie tut. Andere Zahlen unter 60 werden ignoriert.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/outputs/plain/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
