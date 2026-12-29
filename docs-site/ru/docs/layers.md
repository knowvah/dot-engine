---
description: Показывать части рисунка или рисовать узлы поверх рёбер
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Слои и порядок рисования

Со слоями один граф даёт несколько рисунков, которые накладываются друг на друга. Каждый
показывает только часть, и всё сохраняет своё место.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Замените в этом примере `layerselect` на `machines`, чтобы увидеть другой слой.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Имена слоёв, снизу вверх. Без этого списка на графе
`layer` ничего не делает.

В SVG есть по одной группе на каждый слой, с классом `layer`, так что скрипт может
показывать и скрывать их. Браузер показывает их все, один поверх другого. У каждого свой
фон, поэтому задайте `bgcolor=transparent`, чтобы видеть не только последний.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

Слой, на котором находится узел, ребро или кластер. Значением может быть:

- имя или его номер в списке, начиная с 1
- диапазон, как в `one:three`
- список, как в `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Задавайте его на каждом узле: значение по умолчанию, как в `node [layer=one]`, в
dot-engine пока не работает. В Graphviz работает.

То, у чего нет `layer`, есть на всех слоях. Есть одно исключение: узел опускается, если
все его рёбра находятся на других слоях. Узлы кластера не перенимают его
слой.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Какие слои рисовать, записывается так же, как `layer`. Остальных в SVG нет
вовсе.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep и layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Другие знаки между именами на случай, если сами имена содержат пробел, двоеточие
или запятую. `layersep` предназначен для `layers` и диапазонов, `layerlistsep` для списков.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

Что рисуется первым. То, что идёт позже, закрывает его.

- **`breadthfirst`** рисует узел, затем его рёбра, по мере обхода графа.
- **`nodesfirst`** рисует рёбра поверх всех узлов.
- **`edgesfirst`** рисует узлы поверх всех рёбер. Хорошо подходит для узлов с заливкой на
  тесном рисунке.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attr-types/layerRange/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
