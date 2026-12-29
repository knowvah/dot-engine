---
description: Získajte pozície a kroky kreslenia ako text
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formáty údajov

Okrem SVG zapisuje dot-engine aj formáty pre iné programy. Ako si nejaký vybrať v kóde, opisuje
stránka [Vykreslenie do iných formátov](/sk/guide/render-formats). V JavaScripte ich potrebujete
zriedka: [`getLayout`](/sk/guide/geometry) vám dá pozície ako objekt.

Príklady na tejto stránke sú výstupom pre tento graf:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Samotný graf s pridanými pozíciami a veľkosťami. Môžete ho nakresliť znova modulom
[`nop`](./positions#nop). Čo znamenajú pridané atribúty, opisuje stránka
[Čo zapisuje rozloženie](./results).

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

To isté ako `dot`, s krokmi na nakreslenie každého prvku, pre programy, ktoré kreslia samy.
Ako ich čítať, ukazuje stránka [Vlastné vykresľovanie pomocou xdot](/sk/guide/xdot-drawops)
a čo znamenajú písmená, opisuje [Kreslenie na pozadí](./background#type-xdot).

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Pre starší program, ktorý číta `xdot`. Napríklad s `1.2` sa prechody zapíšu ako obyčajné farby.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json a json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Rovnaký obsah ako JSON. `json` obsahuje kroky kreslenia z `xdot`, `json0` ich vynecháva. Názvy
v ňom môžu byť v inom poradí než v Graphvize.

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

Jeden riadok pre každý prvok, ľahko čitateľný malým skriptom. Čísla sú v palcoch.
`plain-ext` uvádza aj [porty](./ports) hrán.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Riadky sú:

- `graph` mierka šírka výška
- `node` názov x y šírka výška popisok štýl tvar farba farba_výplne
- `edge` chvost hlava n x₁ y₁ … xₙ yₙ [popisok x y] štýl farba
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Kde výstup `dot` a `xdot` zalamuje dlhé texty, v znakoch. `0` znamená, že nikdy. Iné čísla
menšie než 60 sa ignorujú.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/outputs/plain/), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
