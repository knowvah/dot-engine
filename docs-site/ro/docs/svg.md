---
description: Dați stil SVG-ului din pagina dumneavoastră
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS și id-uri

Un SVG este alcătuit din elemente, ca o pagină web. Dacă îl puneți în pagina dumneavoastră, îi
puteți da stil cu CSS și puteți ajunge la fiecare nod dintr-un script.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Rezultatul obișnuit. Fiecare nod, muchie și cluster este un grup cu un `id`, un `class` și un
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

Titlul este numele nodului. Pentru o muchie este `a->b`. Browserele îl arată ca indiciu
(tooltip). Cum se obține un SVG găsiți pe pagina
[Randare în alte formate](/ro/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Un `id` propriu, în loc de `node1`. Folosiți fiecare o singură dată într-o pagină. Un `id` pe
graf se pune și în fața tuturor id-urilor pe care nu le stabiliți, așa că două desene dintr-o
pagină nu se amestecă.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Una sau mai multe clase pentru CSS, cu spații între ele. Se adaugă la `node`, `edge`, `cluster`
sau `graph`.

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

Dimensiunea unui nod este fixată înainte să intervină CSS, deci nu măriți textul cu el.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Adresa unui fișier CSS, pentru un fișier SVG care este deschis de sine stătător. Într-o pagină,
folosiți CSS-ul paginii.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id`-ul elementului `<svg>` însuși. Id-urile din interiorul lui rămân cum sunt.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
