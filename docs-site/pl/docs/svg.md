---
description: Nadaj styl SVG na swojej stronie
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS i identyfikatory

SVG składa się z elementów, jak strona internetowa. Jeśli wstawisz je do swojej strony,
możesz nadać mu styl za pomocą CSS i dotrzeć do każdego węzła ze skryptu.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Zwykły wynik. Każdy węzeł, krawędź i klaster to grupa z `id`, `class` i `<title>`:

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

Tytuł to nazwa węzła. Dla krawędzi to `a->b`. Przeglądarki pokazują go jako dymek. Jak
uzyskać SVG, opisuje strona
[Renderowanie do innych formatów](/pl/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Własny `id` zamiast `node1`. Każdego używaj na stronie tylko raz. `id` na grafie jest też
dodawane na początku wszystkich identyfikatorów, których nie ustawiasz, dzięki czemu dwa
rysunki na jednej stronie się nie mieszają.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Jedna lub więcej klas dla CSS, rozdzielonych spacjami. Są dodawane do `node`, `edge`,
`cluster` lub `graph`.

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

Rozmiar węzła jest ustalony, zanim zadziała CSS, więc nie powiększaj nim tekstu.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Adres pliku CSS, dla pliku SVG otwieranego samodzielnie. Na stronie używaj CSS tej strony.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id` samego elementu `<svg>`. Identyfikatory wewnątrz niego pozostają bez zmian.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
