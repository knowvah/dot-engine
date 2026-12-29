---
description: Hae sijainnit ja piirtovaiheet tekstinä
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tietomuodot

SVG:n lisäksi dot-engine kirjoittaa muotoja muille ohjelmille. Muodon valitseminen koodissa
neuvotaan sivulla [Renderöinti muihin muotoihin](/fi/guide/render-formats). JavaScriptissä
niitä tarvitaan harvoin: [`getLayout`](/fi/guide/geometry) antaa sijainnit oliona.

Tämän sivun esimerkit ovat tämän graafin tuloste:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Itse graafi, johon on lisätty sijainnit ja koot. Voit piirtää sen uudelleen moottorilla
[`nop`](./positions#nop). Lisättyjen attribuuttien merkitys kerrotaan sivulla
[Mitä asettelu kirjoittaa](./results).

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

Sama kuin `dot`, ja lisäksi kunkin elementin piirtovaiheet, itse piirtäviä ohjelmia varten.
[Oma renderöinti xdotin piirto-operaatioilla](/fi/guide/xdot-drawops) näyttää, miten ne
luetaan, ja [Taustalle piirtäminen](./background#type-xdot), mitä kirjaimet tarkoittavat.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Vanhemmalle ohjelmalle, joka lukee `xdot`-muotoa. Esimerkiksi arvolla `1.2` liukuvärit
kirjoitetaan tavallisina väreinä.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json ja json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Sama sisältö JSON-muodossa. `json` sisältää `xdot`-muodon piirtovaiheet, `json0` jättää ne
pois. Sen nimet voivat olla eri järjestyksessä kuin Graphvizissä.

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

Yksi rivi kutakin elementtiä kohti, helppo lukea pienellä skriptillä. Luvut ovat tuumia.
`plain-ext` antaa lisäksi kaarten [portit](./ports).

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Rivit ovat:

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

Kohta, josta `dot`- ja `xdot`-tuloste katkaisee pitkät tekstit, merkkeinä. `0` tarkoittaa,
ettei se katkaise koskaan. Muut alle 60:n luvut ohitetaan.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/outputs/plain/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
