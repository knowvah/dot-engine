---
description: Få positioner og tegnetrin som tekst
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dataformater

Ud over SVG skriver dot-engine formater til andre programmer. Hvordan du vælger et i kode,
står på siden [Render til andre formater](/da/guide/render-formats). I JavaScript får du
sjældent brug for dem: [`getLayout`](/da/guide/geometry) giver dig positionerne som et
objekt.

Eksemplerne på denne side er outputtet for denne graf:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Selve grafen med positionerne og størrelserne føjet til. Du kan tegne den igen med motoren
[`nop`](./positions#nop). Hvad de tilføjede attributter betyder, står på siden
[Hvad layoutet skriver](./results).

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

Det samme som `dot` med trinnene til at tegne hvert element, til programmer, der selv
tegner. [Egen rendering med xdot](/da/guide/xdot-drawops) viser, hvordan du læser dem, og
[Tegne i baggrunden](./background#type-xdot), hvad bogstaverne betyder.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Til et ældre program, der læser `xdot`. Med `1.2` skrives farveovergange for eksempel som
almindelige farver.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json og json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Det samme indhold som JSON. `json` har tegnetrinnene fra `xdot`, `json0` udelader dem.
Navnene i det kan stå i en anden rækkefølge end i Graphviz.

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

Én linje for hvert element, nem at læse med et lille script. Tallene er tommer. `plain-ext`
giver også kanternes [porte](./ports).

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Linjerne er:

- `graph` skala bredde højde
- `node` navn x y bredde højde etiket stil form farve udfyldningsfarve
- `edge` hale hoved n x₁ y₁ … xₙ yₙ [etiket x y] stil farve
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Hvor outputtet fra `dot` og `xdot` bryder lange tekster, i tegn. `0` betyder, at det aldrig
sker. Andre tal under 60 ignoreres.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/outputs/plain/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
