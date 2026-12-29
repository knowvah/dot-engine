---
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
description: Formázza az SVG-t a saját oldalán
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS és azonosítók

Az SVG elemekből áll, mint egy weboldal. Ha beteszi a saját oldalába, CSS-sel formázhatja, és
minden csúcsot elérhet egy szkriptből.

## svg {#svg}

<KeywordFacts ids="format:svg" />

A szokásos kimenet. Minden csúcs, él és klaszter egy csoport `id` és `class` attribútummal,
valamint egy `<title>` elemmel:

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

A cím a csúcs neve. Él esetén `a->b`. A böngészők buboréksúgóként mutatják. Arról,
hogyan kaphat SVG-t, a [Renderelés más formátumokba](/hu/guide/render-formats) oldal szól.

## id {#id}

<KeywordFacts ids="attribute:id" />

Saját `id` a `node1` helyett. Mindegyiket csak egyszer használja egy oldalon. A gráfon megadott
`id` az összes olyan azonosító elé is odakerül, amelyet nem Ön állít be, így két rajz nem
keveredik egy oldalon.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Egy vagy több CSS-osztály, szóközzel elválasztva. A `node`, `edge`, `cluster` vagy `graph`
osztályhoz adódnak hozzá.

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

A csúcs mérete azelőtt rögzül, hogy a CSS érvényre jutna, ezért ne ezzel nagyítsa a szöveget.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Egy CSS-fájl címe, az önmagában megnyitott SVG-fájlhoz. Weboldalon az oldal CSS-ét használja.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

Magának az `<svg>` elemnek az `id` attribútuma. A benne lévő azonosítók változatlanok maradnak.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
