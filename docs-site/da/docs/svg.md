---
description: Style SVG'en på din side
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS og id’er

En SVG består af elementer ligesom en webside. Sætter du den ind i din side, kan du style den
med CSS og nå hver knude fra et script.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Det sædvanlige output. Hver knude, kant og cluster er en gruppe med et `id`, en `class` og en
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

Titlen er knudens navn. For en kant er den `a->b`. Browsere viser den som et værktøjstip.
Hvordan du får en SVG, står på siden [Render til andre formater](/da/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Et `id` af dit eget i stedet for `node1`. Brug hvert kun én gang på en side. Et `id` på
grafen sættes også foran alle de id’er, du ikke angiver, så to tegninger på en side ikke
blandes sammen.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

En eller flere klasser til CSS med mellemrum imellem. De føjes til `node`, `edge`, `cluster`
eller `graph`.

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

Knudens størrelse ligger fast, før CSS kommer ind, så gør ikke teksten større med den.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Adressen på en CSS-fil, til en SVG-fil, der åbnes for sig selv. I en side skal du bruge
sidens CSS.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id` for selve `<svg>`-elementet. Id’erne inden i det forbliver, som de er.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
