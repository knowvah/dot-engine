---
description: Gestalten Sie die SVG-Ausgabe auf Ihrer Seite
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS und IDs

Eine SVG-Ausgabe besteht aus Elementen, wie eine Webseite. Wenn Sie sie in Ihre Seite
einfügen, können Sie sie mit CSS gestalten und jeden Knoten aus einem Skript erreichen.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Die übliche Ausgabe. Jeder Knoten, jede Kante und jeder Cluster ist eine Gruppe mit einer
`id`, einer `class` und einem `<title>`:

```dot sample
digraph {
  a -> b
}
```

```html
<g id="node1" class="node">
<title>a</title>
<ellipse … />
<text …>a</text>
</g>
```

Der Titel ist der Name des Knotens. Bei einer Kante ist er `a->b`. Browser zeigen ihn als
Tooltip. Wie Sie eine SVG-Ausgabe erhalten, steht auf der Seite
[In andere Formate rendern](/de/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Eine eigene `id` statt `node1`. Verwenden Sie jede nur einmal auf einer Seite. Eine `id` am
Graphen wird außerdem allen IDs vorangestellt, die Sie nicht setzen, sodass sich zwei
Zeichnungen auf einer Seite nicht vermischen.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Eine oder mehrere Klassen für CSS, mit Leerzeichen dazwischen. Sie werden zu `node`, `edge`,
`cluster` oder `graph` hinzugefügt.

```dot sample
digraph {
  a [class="done"]
  b [class="open urgent"]
  a -> b
}
```

```css
.node.done ellipse { fill: palegreen; }
.node.urgent text { font-weight: bold; }
```

Die Größe eines Knotens steht fest, bevor CSS dazukommt, machen Sie den Text damit also nicht
größer.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Die Adresse einer CSS-Datei, für eine SVG-Datei, die für sich allein geöffnet wird. In einer
Seite verwenden Sie das CSS der Seite.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

Die `id` des `<svg>`-Elements selbst. Die IDs darin bleiben, wie sie sind.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
