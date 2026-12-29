---
description: Начать или закончить ребро на стороне или поле
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Где рёбра касаются узла

Ребро направлено в центр узла и останавливается на его границе. Вместо этого его можно
подвести к одной из сторон, к полю [записи](./records) или к ячейке
[таблицы](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port и node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Напишите место после имени узла, через двоеточие:

- **`a:e`**, сторона: `n`, `e`, `s` и `w` для верха, правой стороны, низа и левой стороны,
  а `ne`, `se`, `sw` и `nw` для углов.
- **`a:x`**, поле или ячейка, по имени, которое у них там есть.
- **`a:x:e`**, сторона поля или ячейки.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Ещё два знака ставятся на место стороны. `c` это центр. С `_`, который является значением по
умолчанию, ребро идёт к ближайшей свободной стороне поля или к центру
узла.

Сторона сохраняет своё место, когда вы поворачиваете рисунок с помощью
[`rankdir`](./direction): `n` всегда верх. Если такого порта нет, выдаётся предупреждение,
и ребро идёт к узлу.

Со [`splines=ortho`](./routing#splines) рёбра не идут к портам и сторонам.

## headport и tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

То же самое в виде атрибутов: `headport` это место, где ребро заканчивается, `tailport`,
где оно начинается. Используйте их, чтобы задать сторону сразу для многих рёбер.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Без узла поле и сторона записываются как `headport="x:e"`. Если у ребра есть и то и другое,
`headport` имеет приоритет над стороной после имени.

## headclip и tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

С `false` ребро не обрезается на границе, а идёт дальше к центру
узла.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

На том конце, где вы выбрали сторону, это ничего не делает.
