---
description: Задайте, где будут узлы, и только рисуйте
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Свои позиции

Можно зафиксировать часть узлов и дать механизму расставить остальные. А можно задать все
позиции, и dot-engine только нарисует.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Где находится центр узла: `x,y`, причём `y` направлена вверх. Единица измерения зависит от
механизма.

- В **neato** и **fdp** это дюймы. Узел начинает там, но перемещается. Если в конце стоит
  `!`, он остаётся на месте.
- В **nop** это пункты, и узел не перемещается никогда.

Остальные механизмы это игнорируют. Рисунок сдвигается так, чтобы он начинался слева
внизу, поэтому важны только расстояния.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

На ребре `pos` хранит точки его линии. Это читает только `nop2`.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

То же, что и `!`, но сразу для многих узлов.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Сколько ваших единиц составляют дюйм. С `72` можно писать в пунктах.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop и nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Два имени для одного механизма. Он оставляет все узлы там, где они есть, и только находит
линии для рёбер. Используйте его для графа, у которого уже есть компоновка, как в выводе
[`dot`](./formats#dot). Если у узла нет `pos`, это ошибка.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

В Graphviz то же самое это `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Сохраняет также линии рёбер и места меток, если они есть в графе.
То же, что и `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Оставляет числа как есть, вместо того чтобы сдвигать рисунок влево вниз. В
dot-engine это делает только `nop`; neato это игнорирует, хотя в Graphviz не так. Это видно
в текстовых форматах, где есть позиции.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Где находятся узлы до того, как механизм начнёт работу. Другое начало может дать другой
рисунок. Если ваш выглядит запутанным, попробуйте несколько чисел.

- **Число** разбрасывает узлы. Одно и то же число даёт один и тот же рисунок.
- **`regular`** ставит их на окружность.
- **`self`** заставляет neato найти начало самому.
- **`random`**: в Graphviz каждый раз другой рисунок. В dot-engine всегда
  один и тот же.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Поворачивает рисунок так, чтобы первое ребро лежало горизонтально, а первый узел был слева.
Число задаёт вместо этого угол, который получает ребро.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim и dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Сколько измерений у компоновки. С `3` у механизма больше места, чтобы распутать граф, а вы
видите результат сверху. `dimen` это то, сколько из них сохраняется в выводе. Если задать
только `dimen`, он действует для обоих.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

Третья координата, для `dim=3`. Она записывается в вывод, но на рисунке
не видна.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attrs/pos/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
