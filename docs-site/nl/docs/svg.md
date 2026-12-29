---
description: Maak de SVG op uw pagina op
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS en ID’s

Een SVG bestaat uit elementen, net als een webpagina. Als u hem in uw pagina zet, kunt u hem
met CSS opmaken en elke knoop vanuit een script bereiken.

## svg {#svg}

<KeywordFacts ids="format:svg" />

De gebruikelijke uitvoer. Elke knoop, kant en elk cluster is een groep met een `id`, een
`class` en een `<title>`:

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

De titel is de naam van de knoop. Voor een kant is het `a->b`. Browsers tonen hem als tooltip.
Hoe u een SVG krijgt, staat op de pagina
[Renderen naar andere formaten](/nl/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Een eigen `id`, in plaats van `node1`. Gebruik elk maar één keer op een pagina. Een `id` op de
graaf komt ook vóór alle id's die u niet instelt, zodat twee tekeningen op een pagina niet
door elkaar gaan.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Een of meer klassen voor CSS, met spaties ertussen. Ze worden aan `node`, `edge`, `cluster` of
`graph` toegevoegd.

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

De grootte van een knoop ligt vast voordat CSS in beeld komt, dus maak de tekst er niet groter
mee.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Het adres van een CSS-bestand, voor een SVG-bestand dat op zichzelf wordt geopend. Gebruik in
een pagina de CSS van de pagina.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

Het `id` van het element `<svg>` zelf. De id's erbinnen blijven zoals ze zijn.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
