---
description: Krijg posities en tekenstappen als tekst
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Gegevensformaten

Naast SVG schrijft dot-engine formaten voor andere programma's. Hoe u er in code een kiest,
staat op de pagina [Renderen naar andere formaten](/nl/guide/render-formats). In JavaScript hebt
u ze zelden nodig: [`getLayout`](/nl/guide/geometry) geeft u de posities als object.

De voorbeelden op deze pagina zijn de uitvoer voor deze graaf:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

De graaf zelf, met de posities en groottes erbij. U kunt hem opnieuw tekenen met de engine
[`nop`](./positions#nop). Wat de toegevoegde attributen betekenen, staat op de pagina
[Wat de lay-out schrijft](./results).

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

Hetzelfde als `dot`, met de stappen om elk element te tekenen, voor programma's die zelf
tekenen. [Eigen rendering](/nl/guide/xdot-drawops) laat zien hoe u ze leest, en
[Op de achtergrond tekenen](./background#type-xdot) wat de letters betekenen.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Voor een ouder programma dat `xdot` leest. Met `1.2` worden bijvoorbeeld kleurverlopen als
effen kleuren geschreven.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json en json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Dezelfde inhoud als JSON. `json` heeft de tekenstappen van `xdot`, `json0` laat ze weg. De
namen erin kunnen in een andere volgorde staan dan in Graphviz.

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

## plain en plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Eén regel voor elk element, gemakkelijk te lezen met een klein script. De getallen zijn
inches. `plain-ext` geeft ook de [poorten](./ports) van de kanten.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

De regels zijn:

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

Waar `dot`- en `xdot`-uitvoer lange teksten afbreekt, in tekens. `0` betekent dat dit nooit
gebeurt. Andere getallen onder 60 worden genegeerd.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/outputs/plain/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
