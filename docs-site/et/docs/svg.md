---
description: Kujundage SVG-d oma lehel
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS ja ID-d

SVG koosneb elementidest nagu veebileht. Kui panete selle oma lehe sisse, saate seda
kujundada CSS-iga ja jõuda skriptist iga sõlmeni.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Tavaline väljund. Iga sõlm, serv ja klaster on rühm, millel on `id`, `class` ja `<title>`:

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

Pealkiri on sõlme nimi. Serval on see `a->b`. Brauserid näitavad seda kohtspikrina. Kuidas
SVG-d saada, on kirjas lehel
[Renderdamine teistesse vormingutesse](/et/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Teie oma `id`, `node1` asemel. Kasutage igaüht lehel ainult üks kord. Graafi `id` läheb ka
kõigi nende ID-de ette, mida te ei määra, nii et kaks joonist lehel ei lähe segi.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Üks või mitu klassi CSS-i jaoks, tühikutega eraldatud. Need lisatakse klassile `node`,
`edge`, `cluster` või `graph`.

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

Sõlme suurus on kindlaks määratud enne, kui CSS mängu tuleb, seega ärge teksti sellega
suuremaks tehke.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

CSS-faili aadress SVG-faili jaoks, mis avatakse eraldi. Lehe sees kasutage lehe CSS-i.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

Elemendi `<svg>` enda `id`. Selle sees olevad ID-d jäävad nii, nagu on.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
