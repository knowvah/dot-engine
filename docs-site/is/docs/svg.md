---
description: Stílsettu SVG-skrána á síðunni þinni
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS og auðkenni

SVG er gert úr einindum, eins og vefsíða. Ef þú setur það inn í síðuna þína getur þú
stílsett það með CSS og náð til hvers hnúts úr skriftu.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Venjulega úttakið. Hver hnútur, leggur og klasi er hópur með `id`, `class` og `<title>`:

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

Titillinn er nafn hnútsins. Fyrir legg er hann `a->b`. Vafrar sýna hann sem ábendingu.
Hvernig fá má SVG stendur á síðunni [Teikna á önnur snið](/is/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Þitt eigið `id`, í stað `node1`. Notaðu hvert aðeins einu sinni á síðu. `id` á grafinu fer
líka fyrir framan öll auðkenni sem þú stillir ekki, svo að tvær teikningar á síðu blandist
ekki.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Einn eða fleiri CSS-flokkar, með bilum á milli. Þeim er bætt við `node`, `edge`,
`cluster` eða `graph`.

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

Stærð hnúts er föst áður en CSS kemur til, svo ekki stækka textann með því.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Vistfang CSS-skrár, fyrir SVG-skrá sem er opnuð ein og sér. Í síðu skaltu nota CSS
síðunnar.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id` á `<svg>`-einindinu sjálfu. Auðkennin inni í því haldast óbreytt.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
