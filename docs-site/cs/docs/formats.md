---
description: Získejte pozice a kroky kreslení jako text
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formáty dat

Kromě SVG zapisuje dot-engine formáty pro jiné programy. Jak některý zvolit v kódu, popisuje
stránka [Vykreslení do jiných formátů](/cs/guide/render-formats). V JavaScriptu je
potřebujete jen zřídka: [`getLayout`](/cs/guide/geometry) vám dá pozice jako objekt.

Příklady na této stránce jsou výstupem pro tento graf:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Samotný graf s přidanými pozicemi a velikostmi. Můžete ho znovu nakreslit modulem rozvržení
[`nop`](./positions#nop). Co přidané atributy znamenají, popisuje stránka
[Co zapisuje rozvržení](./results).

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

Totéž co `dot`, s kroky k nakreslení každého prvku, pro programy, které kreslí samy. Jak je
číst, ukazuje [Vlastní vykreslování](/cs/guide/xdot-drawops) a co znamenají písmena,
[Kreslení na pozadí](./background#type-xdot).

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Pro starší program, který čte `xdot`. S `1.2` se například přechody zapisují jako obyčejné
barvy.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json a json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Stejný obsah jako JSON. `json` obsahuje kroky kreslení z `xdot`, `json0` je vynechává. Názvy
v něm mohou být v jiném pořadí než v Graphvizu.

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

## plain a plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Jeden řádek pro každý prvek, snadno čitelný malým skriptem. Čísla jsou v palcích. `plain-ext`
uvádí také [porty](./ports) hran.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Řádky jsou tyto:

- `graph` měřítko šířka výška
- `node` název x y šířka výška popisek styl tvar barva barva_výplně
- `edge` ocas hlava n x₁ y₁ … xₙ yₙ [popisek x y] styl barva
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Kde výstup `dot` a `xdot` zalamuje dlouhé texty, ve znacích. `0` znamená, že nikdy. Jiná
čísla menší než 60 se ignorují.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/outputs/plain/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
