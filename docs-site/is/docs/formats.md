---
description: Fáðu staðsetningar og teikniaðgerðir sem texta
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Gagnasnið

Auk SVG skrifar dot-engine snið fyrir önnur forrit. Hvernig eitt þeirra er valið í kóða
stendur á síðunni [Teikna á önnur snið](/is/guide/render-formats). Í JavaScript þarftu þau
sjaldan: [`getLayout`](/is/guide/geometry) gefur þér staðsetningarnar sem hlut.

Dæmin á þessari síðu eru úttakið fyrir þetta graf:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Grafið sjálft, með staðsetningum og stærðum bætt við. Þú getur teiknað það aftur með
uppsetningarvélinni [`nop`](./positions#nop). Hvað viðbættu eigindirnar merkja stendur á
síðunni [Það sem uppsetningin skrifar](./results).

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

Það sama og `dot`, með aðgerðunum til að teikna hvert einindi, fyrir forrit sem teikna
sjálf. [Eigin teiknun með xdot-teikniaðgerðum](/is/guide/xdot-drawops) sýnir hvernig á að
lesa þær og [Teiknað í bakgrunninn](./background#type-xdot) hvað bókstafirnir merkja.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Fyrir eldra forrit sem les `xdot`. Með `1.2`, til dæmis, eru litstiglar skrifaðir sem
einfaldir litir.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json og json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Sama innihald sem JSON. `json` hefur teikniaðgerðir `xdot`, `json0` sleppir þeim. Nöfnin í
því geta verið í annarri röð en í Graphviz.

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

## plain og plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Ein lína fyrir hvert einindi, auðlesin með lítilli skriftu. Tölurnar eru tommur.
`plain-ext` gefur líka [tengi](./ports) leggjanna.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Línurnar eru:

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

Hvar úttak `dot` og `xdot` brýtur langa texta, í stöfum. `0` merkir að það gerir það
aldrei. Aðrar tölur undir 60 eru hunsaðar.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/outputs/plain/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
