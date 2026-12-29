---
description: Obtenez les positions et les opérations de dessin sous forme de texte
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formats de données

Outre le SVG, dot-engine écrit des formats destinés à d’autres programmes. La façon d’en choisir
un dans le code est décrite sur la page [Rendu vers d’autres formats](/fr/guide/render-formats).
En JavaScript, vous en avez rarement besoin : [`getLayout`](/fr/guide/geometry) vous donne les
positions sous forme d’objet.

Les exemples de cette page sont la sortie pour ce graphe :

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Le graphe lui-même, avec les positions et les tailles ajoutées. Vous pouvez le redessiner avec
le moteur [`nop`](./positions#nop). La signification des attributs ajoutés est décrite sur la
page [Ce que la disposition écrit](./results).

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

Identique à `dot`, avec les opérations pour dessiner chaque élément, pour les programmes qui
dessinent eux-mêmes. [Rendu personnalisé avec les opérations de dessin xdot](/fr/guide/xdot-drawops)
montre comment les lire, et [Dessiner en arrière-plan](./background#type-xdot) ce que
signifient les lettres.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Pour un programme plus ancien qui lit `xdot`. Avec `1.2`, par exemple, les dégradés sont écrits
comme des couleurs unies.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json et json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Le même contenu en JSON. `json` contient les opérations de dessin de `xdot`, `json0` les omet.
Les noms peuvent y être dans un autre ordre que dans Graphviz.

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

## plain et plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Une ligne par élément, facile à lire avec un petit script. Les nombres sont en pouces.
`plain-ext` donne aussi les [ports](./ports) des arêtes.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Les lignes sont :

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

L’endroit où les sorties `dot` et `xdot` coupent les longs textes, en caractères. `0` veut dire
qu’elles ne le font jamais. Les autres nombres inférieurs à 60 sont ignorés.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/outputs/plain/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
