---
description: Напишите текст узла, ребра или графа
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Метки

Метка — это текст, который вы видите. Узел показывает своё имя, пока вы не дадите ему
метку. У рёбер, кластеров и графа собственной метки нет.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Поэтому у узлов могут быть короткие имена, которые легко писать, и длинные метки.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Текст бывает в одном из двух видов. В кавычках это обычный текст с кодами, описанными ниже.
Между `<` и `>` это [HTML-подобный](./html-text) текст, и его части могут быть жирными или
другого цвета.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` оставляет узел пустым. В [записи](./records) метка к тому же делит узел на поля.

## Новые строки {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Для новой строки есть три кода. Они также говорят, где окажется строка, которая там
**заканчивается**: `\n` — посередине, `\l` — слева, а `\r` — справа.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Если весь текст должен быть слева, завершите и последнюю строку кодом `\l`. Без него
последняя строка окажется посередине.

Текст никогда не разбивается на строки за вас. Длинная метка даёт широкий узел.

## Имена в тексте {#type-escstring}

<KeywordFacts ids="type:escString" />

Некоторые коды заменяют собой имя. Задайте такую метку один раз для всех узлов или рёбер, и
каждый покажет своё. В метках и ссылках коды
работают как есть; во всплывающей подсказке пишите две обратные косые черты. Наведите
указатель на узел, чтобы увидеть его подсказку.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Чтобы написать обратную косую черту, используйте две: `"C:\\temp"`.

## \N, \G и \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` — имя узла. Работает только на узлах.
- `\G` — имя графа или кластера, которому принадлежит метка.
- `\L` — сама метка. Этот код предназначен для ссылок и всплывающих подсказок,
  а не для меток.

Во [всплывающей подсказке](./links#tooltip) этим кодам и `\E`, `\T` и `\H` нужны две
обратные косые черты: `\\N`. С одной вы получите только букву. В Graphviz тоже так.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T и \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Для рёбер: `\T` — имя узла на хвостовом конце, `\H` — на головном, а `\E` — оба имени с
оператором между ними.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Особые символы {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Любой символ можно набрать как есть. Или записать его так, как это делается в HTML, по
имени или номеру: `&eacute;`, `&#945;`, `&#x3b1;`. Несуществующее имя остаётся таким, как
вы его написали.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Указывает, от чего отсчитываются `\l` и `\r`. По умолчанию — от края узла. При `true` — от
самой широкой строки текста, так что строки остаются вместе.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

В документации Graphviz этот атрибут указан также для рёбер, кластеров и графа. Там он
ничего не делает.

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/docs/attr-types/escString/), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
