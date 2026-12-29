---
description: Gi SVG-en på siden din stil
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS og ID-er

En SVG er bygd opp av elementer, som en nettside. Hvis du setter den inn i siden din, kan du
gi den stil med CSS og nå hver node fra et skript.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Det vanlige utdataformatet. Hver node, kant og klynge er en gruppe med en `id`, en `class` og
en `<title>`:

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

Tittelen er navnet på noden. For en kant er den `a->b`. Nettlesere viser den som et
verktøytips. Hvordan du får en SVG, står på siden
[Render til andre formater](/no/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

En egen `id` i stedet for `node1`. Bruk hver bare én gang på en side. En `id` på grafen
settes også foran alle ID-ene du ikke setter selv, slik at to tegninger på en side ikke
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

Én eller flere klasser for CSS, med mellomrom mellom dem. De legges til `node`, `edge`,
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

Størrelsen på en node er fastsatt før CSS kommer inn, så ikke gjør teksten større med den.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Adressen til en CSS-fil, for en SVG-fil som åpnes for seg selv. I en side bruker du CSS-en
til siden.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id`-en til selve `<svg>`-elementet. ID-ene inni det forblir som de er.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
