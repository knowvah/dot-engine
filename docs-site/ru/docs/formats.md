---
description: Получите позиции и команды рисования в виде текста
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Форматы данных

Кроме SVG, dot-engine записывает форматы для других программ. Как выбрать формат в коде,
описано на странице [Рендеринг в другие форматы](/ru/guide/render-formats). В JavaScript они
нужны редко: [`getLayout`](/ru/guide/geometry) даёт позиции в виде объекта.

Примеры на этой странице — это вывод для такого графа:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Сам граф с добавленными позициями и размерами. Его можно нарисовать снова механизмом
[`nop`](./positions#nop). Что означают добавленные атрибуты, описано на странице
[Что записывает компоновка](./results).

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

То же, что `dot`, плюс команды рисования каждого элемента, для программ, которые рисуют
сами. Как их читать, показано в разделе
[Собственный рендеринг](/ru/guide/xdot-drawops), а что означают буквы — в разделе
[Рисование на фоне](./background#type-xdot).

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Для более старой программы, читающей `xdot`. Например, с `1.2` градиенты записываются как
простые цвета.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json и json0 {#json}

<KeywordFacts ids="format:json format:json0" />

То же содержимое в виде JSON. В `json` есть команды рисования из `xdot`, в `json0` они
опущены. Имена в нём могут идти в другом порядке, чем в Graphviz.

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

## plain и plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

По одной строке на каждый элемент, легко читается небольшим скриптом. Числа — в дюймах.
`plain-ext` даёт также [порты](./ports) рёбер.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Строки такие:

- `graph` масштаб ширина высота
- `node` имя x y ширина высота метка стиль форма цвет цвет_заливки
- `edge` хвост голова n x₁ y₁ … xₙ yₙ [метка x y] стиль цвет
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Где вывод `dot` и `xdot` разбивает длинные тексты, в символах. `0` означает, что не
разбивает никогда. Остальные числа меньше 60 игнорируются.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/docs/outputs/plain/), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
