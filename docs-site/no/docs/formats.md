---
description: Få posisjoner og tegnesteg som tekst
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dataformater

I tillegg til SVG skriver dot-engine formater for andre programmer. Hvordan du velger et i
kode, står på siden [Render til andre formater](/no/guide/render-formats). I JavaScript
trenger du dem sjelden: [`getLayout`](/no/guide/geometry) gir deg posisjonene som et objekt.

Eksemplene på denne siden er utdataene for denne grafen:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Selve grafen, med posisjonene og størrelsene lagt til. Du kan tegne den igjen med motoren
[`nop`](./positions#nop). Hva de tillagte attributtene betyr, står på siden
[Hva layouten skriver](./results).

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

Det samme som `dot`, med stegene for å tegne hvert element, for programmer som tegner selv.
[Egen rendering](/no/guide/xdot-drawops) viser hvordan du leser dem, og
[Tegne i bakgrunnen](./background#type-xdot) hva bokstavene betyr.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

For et eldre program som leser `xdot`. Med for eksempel `1.2` skrives fargeoverganger som
vanlige farger.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json og json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Det samme innholdet som JSON. `json` har tegnestegene fra `xdot`, `json0` utelater dem.
Navnene i det kan stå i en annen rekkefølge enn i Graphviz.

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

Én linje for hvert element, lett å lese med et lite skript. Tallene er tommer. `plain-ext`
gir også [portene](./ports) til kantene.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Linjene er:

- `graph` skala bredde høyde
- `node` navn x y bredde høyde etikett stil form farge fyllfarge
- `edge` hale hode n x₁ y₁ … xₙ yₙ [etikett x y] stil farge
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Hvor `dot`- og `xdot`-utdata bryter lange tekster, i tegn. `0` betyr at det aldri skjer.
Andre tall under 60 ignoreres.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/outputs/plain/), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
