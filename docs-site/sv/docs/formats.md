---
description: Få positioner och ritsteg som text
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dataformat

Förutom SVG skriver dot-engine format för andra program. Hur du väljer ett i kod står på sidan
[Rendera till andra format](/sv/guide/render-formats). I JavaScript behöver du dem sällan:
[`getLayout`](/sv/guide/geometry) ger dig positionerna som ett objekt.

Exemplen på den här sidan är utdata för den här grafen:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Själva grafen, med positioner och storlekar tillagda. Du kan rita den igen med motorn
[`nop`](./positions#nop). Vad de tillagda attributen betyder står på sidan
[Vad layouten skriver](./results).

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

Samma som `dot`, med stegen för att rita varje element, för program som ritar själva.
[Egen rendering med xdot-ritoperationer](/sv/guide/xdot-drawops) visar hur du läser dem, och
[Rita i bakgrunden](./background#type-xdot) vad bokstäverna betyder.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

För ett äldre program som läser `xdot`. Med `1.2`, till exempel, skrivs övertoningar som
enfärgade.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json och json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Samma innehåll som JSON. `json` har ritstegen från `xdot`, `json0` utelämnar dem. Namnen i den
kan stå i en annan ordning än i Graphviz.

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

## plain och plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

En rad för varje element, lätt att läsa med ett litet skript. Talen är tum. `plain-ext` ger
också kanternas [portar](./ports).

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Raderna är:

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

Var utdata i `dot` och `xdot` bryter långa texter, i tecken. `0` betyder att det aldrig sker.
Andra tal under 60 ignoreras.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/outputs/plain/), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
