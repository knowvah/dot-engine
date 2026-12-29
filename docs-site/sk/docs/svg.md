---
description: Upravte štýl SVG na svojej stránke
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS a identifikátory

SVG sa skladá z prvkov, ako webová stránka. Ak ho vložíte do svojej stránky, môžete mu upraviť
štýl pomocou CSS a dostať sa zo skriptu ku každému uzlu.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Zvyčajný výstup. Každý uzol, hrana a klaster je skupina s `id`, `class`
a `<title>`:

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

Titulok je názov uzla. Pri hrane je to `a->b`. Prehliadače ho zobrazujú ako bublinu (tooltip).
Ako získať SVG, opisuje stránka
[Vykreslenie do iných formátov](/sk/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Vlastné `id` namiesto `node1`. Každé použite na stránke len raz. `id` na grafe sa navyše pridá
pred všetky identifikátory, ktoré nenastavíte, takže dve kresby na jednej stránke sa
nepomiešajú.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Jedna alebo viac tried pre CSS, oddelených medzerami. Pridajú sa k `node`,
`edge`, `cluster` alebo `graph`.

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

Veľkosť uzla je pevne daná skôr, než príde na rad CSS, takže ním text nezväčšujte.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Adresa súboru CSS, pre súbor SVG, ktorý sa otvára samostatne. V stránke použite CSS tej stránky.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id` samotného prvku `<svg>`. Identifikátory vnútri neho zostávajú, aké sú.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
