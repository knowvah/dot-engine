---
description: Нарисовать несколько рёбер между двумя узлами или объединить их
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Параллельные и общие рёбра

Напишите ребро дважды, и получится два ребра. Чтобы было только одно, используйте
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Имя ребра. Если написать ребро ещё раз с тем же `key`, это то же самое ребро, и вы его
изменяете. Без `key` это было бы второе ребро.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Он должен стоять на самом ребре; в `edge [key=x]` он ничего не делает. В графе `strict`
он не может создать второе ребро.

## Несколько линий для одного ребра {#parallel}

<KeywordFacts ids="color:parallel" />

Список цветов с `:` между ними рисует по линии на каждый, рядом друг с другом.
Стрелка имеет первый цвет.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` оставляет разрыв, и получается двойная линия.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Объединяет рёбра, которые некоторое время идут одним путём. В dot у них этот участок общий.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Во всех механизмах два ребра между одними и теми же узлами становятся одним, и оно
сохраняет цвет первого. В dot `a -> b` и `b -> a` становятся одной линией с двумя
стрелками. Там рёбра с разными метками остаются раздельными.

## samehead и sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Рёбра с одинаковым `samehead` сходятся в одной точке там, где они заканчиваются, а рёбра с
одинаковым `sametail` начинаются в одной точке. Значением служит любое слово по вашему
выбору.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Это заменяет [порт](./ports) на этом конце.
