---
description: Оформляйте SVG на своей странице
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS и идентификаторы

SVG состоит из элементов, как веб-страница. Если вставить его в свою страницу, его можно
оформлять с помощью CSS и обращаться к каждому узлу из скрипта.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Обычный вывод. Каждый узел, ребро и кластер — это группа с `id`, `class` и `<title>`:

```dot sample
digraph {
  a -> b
}
```

```html
<g id="node1" class="node">
<title>a</title>
<ellipse … />
<text …>a</text>
</g>
```

Заголовок — это имя узла. Для ребра это `a->b`. Браузеры показывают его как всплывающую
подсказку. Как получить SVG, описано на странице
[Рендеринг в другие форматы](/ru/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Собственный `id` вместо `node1`. Используйте каждый только один раз на странице. `id`,
заданный графу, также ставится перед всеми идентификаторами, которые вы не задаёте, чтобы
два рисунка на одной странице не смешивались.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Один или несколько классов для CSS, разделённых пробелами. Они добавляются к `node`,
`edge`, `cluster` или `graph`.

```dot sample
digraph {
  a [class="done"]
  b [class="open urgent"]
  a -> b
}
```

```css
.node.done ellipse { fill: palegreen; }
.node.urgent text { font-weight: bold; }
```

Размер узла определяется до того, как вступает в дело CSS, поэтому не увеличивайте с его
помощью текст.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Адрес файла CSS для файла SVG, который открывают сам по себе. На странице используйте CSS
страницы.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`id` самого элемента `<svg>`. Идентификаторы внутри него остаются как есть.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
