---
description: Upravte vzhled SVG na své stránce
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS a identifikátory

SVG se skládá z prvků jako webová stránka. Vložíte-li ho do své stránky, můžete upravit jeho
vzhled pomocí CSS a ze skriptu se dostat ke každému uzlu.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Obvyklý výstup. Každý uzel, hrana a cluster je skupina s `id`, `class` a `<title>`:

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

Prvek title obsahuje název uzlu. U hrany je to `a->b`. Prohlížeče ho ukazují jako popisek po
najetí (tooltip). Jak získat SVG, popisuje stránka
[Vykreslení do jiných formátů](/cs/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Vlastní `id` místo `node1`. Každé použijte na stránce jen jednou. `id` na grafu se také
předřadí všem identifikátorům, které nenastavíte, takže se dvě kresby na stránce nepopletou.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Jedna nebo více tříd pro CSS, oddělených mezerami. Přidávají se k `node`, `edge`, `cluster`
nebo `graph`.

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

Velikost uzlu je pevně dána dřív, než přijde na řadu CSS, takže jím text nezvětšujte.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Adresa souboru CSS pro soubor SVG, který se otevírá samostatně. Na stránce použijte CSS
stránky.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id` samotného prvku `<svg>`. Identifikátory uvnitř něj zůstávají, jak jsou.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
