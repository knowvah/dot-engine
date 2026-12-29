---
description: Obțineți pozițiile și pașii de desenare ca text
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formate de date

Pe lângă SVG, dot-engine scrie formate pentru alte programe. Cum se alege unul în cod găsiți pe
pagina [Randare în alte formate](/ro/guide/render-formats). În JavaScript aveți rareori nevoie
de ele: [`getLayout`](/ro/guide/geometry) vă dă pozițiile ca obiect.

Exemplele de pe această pagină sunt rezultatul pentru acest graf:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Graful însuși, cu pozițiile și dimensiunile adăugate. Îl puteți desena din nou cu motorul
[`nop`](./positions#nop). Ce înseamnă atributele adăugate găsiți pe pagina
[Ce scrie aranjarea](./results).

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

La fel ca `dot`, cu pașii de desenare pentru fiecare element, pentru programele care desenează
singure. [Randarea proprie](/ro/guide/xdot-drawops) arată cum se citesc, iar
[Desenarea în fundal](./background#type-xdot) ce înseamnă literele.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Pentru un program mai vechi care citește `xdot`. Cu `1.2`, de exemplu, gradienții sunt scriși
ca culori simple.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json și json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Același conținut ca JSON. `json` are pașii de desenare din `xdot`, `json0` îi lasă deoparte.
Numele din el pot fi în altă ordine decât în Graphviz.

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

## plain și plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Un rând pentru fiecare element, ușor de citit cu un script mic. Numerele sunt în inch.
`plain-ext` dă și [porturile](./ports) muchiilor.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Rândurile sunt:

- `graph` scale width height
- `node` name x y width height label style shape color fillcolor
- `edge` tail head n x₁ y₁ … xₙ yₙ [label x y] style color
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Unde rupe rezultatul `dot` și `xdot` textele lungi, în caractere. `0` înseamnă că nu o face
niciodată. Celelalte numere sub 60 sunt ignorate.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/docs/outputs/plain/), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
