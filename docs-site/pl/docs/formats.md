---
description: Uzyskaj pozycje i kroki rysowania jako tekst
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formaty danych

Oprócz SVG dot-engine zapisuje formaty dla innych programów. Jak wybrać format w kodzie,
opisuje strona [Renderowanie do innych formatów](/pl/guide/render-formats). W JavaScripcie
rzadko ich potrzebujesz: [`getLayout`](/pl/guide/geometry) daje pozycje jako obiekt.

Przykłady na tej stronie to wynik dla tego grafu:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Sam graf z dodanymi pozycjami i rozmiarami. Możesz narysować go ponownie silnikiem
[`nop`](./positions#nop). Co znaczą dodane atrybuty, opisuje strona
[Co zapisuje układ](./results).

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

To samo co `dot`, z krokami rysowania każdego elementu, dla programów, które rysują same.
[Własne renderowanie](/pl/guide/xdot-drawops) pokazuje, jak je odczytać, a
[Rysowanie w tle](./background#type-xdot), co znaczą litery.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Dla starszego programu, który czyta `xdot`. Przy `1.2` na przykład gradienty są zapisywane
jako zwykłe kolory.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json i json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Ta sama zawartość jako JSON. `json` ma kroki rysowania z `xdot`, `json0` je pomija. Nazwy w
nim mogą być w innej kolejności niż w Graphvizie.

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain i plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Jeden wiersz na każdy element, łatwy do odczytania małym skryptem. Liczby są w calach.
`plain-ext` podaje też [porty](./ports) krawędzi.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Wiersze to:

- `graph` skala szerokość wysokość
- `node` nazwa x y szerokość wysokość etykieta styl kształt kolor kolor_wypełnienia
- `edge` ogon głowa n x₁ y₁ … xₙ yₙ [etykieta x y] styl kolor
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Gdzie wynik `dot` i `xdot` łamie długie teksty, w znakach. `0` oznacza, że nigdy tego nie
robi. Inne liczby mniejsze niż 60 są ignorowane.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/docs/outputs/plain/),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
