---
description: Нарисуйте файл, базу данных или компонент
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Символы: файлы, базы данных, компоненты

Некоторые формы обозначают какую-то вещь, и это помогает в рисунках о программном
обеспечении.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Это такие же узлы, как все остальные: они принимают цвет, и им можно задать
[размер](./node-size).

## Листы и папки {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Лист с загнутым углом, страница с ярлычком слева и папка с ярлычком справа.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Данные и программы {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Цилиндр — обычный знак базы данных. Компонент взят из UML. `box3d` — это прямоугольник с
объёмом.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Здесь у цилиндра всегда один контур. В Graphviz `peripheries=2` даёт ему второй.
