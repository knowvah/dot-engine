---
description: Ottieni posizioni e passi di disegno come testo
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formati di dati

Oltre all'SVG, dot-engine scrive formati per altri programmi. Come sceglierne uno nel codice
è nella pagina [Rendering in altri formati](/it/guide/render-formats). In JavaScript servono
di rado: [`getLayout`](/it/guide/geometry) ti dà le posizioni come oggetto.

Gli esempi di questa pagina sono l'output per questo grafo:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Il grafo stesso, con l'aggiunta di posizioni e dimensioni. Puoi disegnarlo di nuovo con il
motore [`nop`](./positions#nop). Il significato degli attributi aggiunti è nella pagina
[Che cosa scrive il layout](./results).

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

Lo stesso di `dot`, con i passi per disegnare ogni elemento, per i programmi che disegnano da
sé. [Rendering personalizzato con le operazioni di disegno xdot](/it/guide/xdot-drawops)
mostra come leggerli, e [Disegnare sullo sfondo](./background#type-xdot) che cosa significano
le lettere.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Per un programma più vecchio che legge `xdot`. Con `1.2`, per esempio, le sfumature vengono
scritte come colori semplici.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json e json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Lo stesso contenuto in JSON. `json` ha i passi di disegno di `xdot`, `json0` li omette. I nomi
al suo interno possono essere in un ordine diverso da quello di Graphviz.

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

## plain e plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Una riga per ogni elemento, facile da leggere con un piccolo script. I numeri sono in pollici.
`plain-ext` fornisce anche le [porte](./ports) degli archi.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Le righe sono:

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

Dove l'output `dot` e `xdot` spezza i testi lunghi, in caratteri. `0` significa che non lo fa
mai. Gli altri numeri inferiori a 60 vengono ignorati.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/outputs/plain/), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
