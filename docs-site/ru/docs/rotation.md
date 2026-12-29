---
description: Повернуть весь рисунок
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Поворот

Поворачивает готовый рисунок вместе с текстом на 90 градусов против часовой стрелки. Это
для бумаги: тогда широкий рисунок помещается на страницу.

Чтобы граф шёл слева направо, а текст можно было читать, используйте вместо этого
[`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Что-то делает только `90`. Любое другое число игнорируется.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

То же, что и `rotate=90`. Так же действует `orientation=landscape` на графе. Достаточно
одного из них.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
