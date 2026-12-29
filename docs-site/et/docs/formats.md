---
description: Saage asukohad ja joonistamise sammud tekstina
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Andmevormingud

Lisaks SVG-le kirjutab dot-engine vorminguid teiste programmide jaoks. Kuidas neid koodis
valida, on kirjas lehel [Renderdamine teistesse vormingutesse](/et/guide/render-formats).
JavaScriptis läheb neid harva vaja: [`getLayout`](/et/guide/geometry) annab teile asukohad
objektina.

Selle lehe näidisväljundid on saadud selle graafi põhjal:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Graaf ise, millele on lisatud asukohad ja suurused. Saate selle uuesti joonistada
mootoriga [`nop`](./positions#nop). Mida lisatud atribuudid tähendavad, on kirjas lehel
[Mida paigutus kirjutab](./results).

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

Sama mis `dot`, koos iga elemendi joonistamise sammudega, programmidele, mis joonistavad
ise. [Oma renderdus xdot-joonistusoperatsioonidega](/et/guide/xdot-drawops) näitab, kuidas
neid lugeda, ja [Taustale joonistamine](./background#type-xdot), mida tähed tähendavad.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Vanemale programmile, mis loeb vormingut `xdot`. Näiteks väärtusega `1.2` kirjutatakse
värviüleminekud tavaliste värvidena.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json ja json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Sama sisu JSON-ina. `json` sisaldab vormingu `xdot` joonistamise samme, `json0` jätab need
välja. Nimed selles võivad olla teises järjekorras kui Graphvizis.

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

## plain ja plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Üks rida iga elemendi kohta, mida on lihtne lugeda väikese skriptiga. Arvud on tollides.
`plain-ext` annab ka servade [pordid](./ports).

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Read on järgmised:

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

Kust vormingute `dot` ja `xdot` väljund murrab pikki tekste, märkides. `0` tähendab, et
kunagi ei murta. Muid 60-st väiksemaid arve eiratakse.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/docs/outputs/plain/),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
