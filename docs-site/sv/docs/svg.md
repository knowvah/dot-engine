---
description: Ge SVG:n en stil på din sida
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS och ID:n

En SVG består av element, som en webbsida. Om du lägger in den i din sida kan du ge den en
stil med CSS och nå varje nod från ett skript.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Den vanliga utdatan. Varje nod, kant och kluster är en grupp med ett `id`, en `class` och en
`<title>`:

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

Titeln är nodens namn. För en kant är den `a->b`. Webbläsare visar den som ett verktygstips.
Hur du får en SVG står på sidan [Rendera till andra format](/sv/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Ett eget `id`, i stället för `node1`. Använd varje bara en gång på en sida. Ett `id` på grafen
sätts också framför alla id:n som du inte anger, så att två ritningar på en sida inte blandas
ihop.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

En eller flera klasser för CSS, med blanksteg mellan dem. De läggs till `node`, `edge`,
`cluster` eller `graph`.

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

En nods storlek är fastställd innan CSS kommer in, så gör inte texten större med det.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Adressen till en CSS-fil, för en SVG-fil som öppnas för sig själv. I en sida använder du
sidans CSS.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id` för själva `<svg>`-elementet. ID:n inuti det förblir som de är.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
