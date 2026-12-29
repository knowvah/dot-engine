---
description: Pokazuj części rysunku albo rysuj węzły nad krawędziami
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Warstwy i kolejność rysowania

Dzięki warstwom jeden graf daje kilka rysunków, które pasują do siebie po nałożeniu jeden na
drugi. Każdy pokazuje tylko część, a wszystko zachowuje swoje miejsce.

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

Zmień w tym przykładzie `layerselect` na `machines`, aby zobaczyć drugą warstwę.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Nazwy warstw, od dołu do góry. Bez tej listy na grafie `layer` nic nie robi.

SVG ma po jednej grupie dla każdej warstwy, z klasą `layer`, więc skrypt może je pokazywać
i ukrywać. Przeglądarka pokazuje je wszystkie, jedna na drugiej. Każda ma własne tło, więc ustaw
`bgcolor=transparent`, aby widzieć więcej niż ostatnią.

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

Warstwa, na której jest węzeł, krawędź lub klaster. Wartością może być:

- nazwa albo jej numer na liście, licząc od 1
- zakres, jak w `one:three`
- lista, jak w `"one,three"`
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

Ustawiaj to na każdym węźle: wartość domyślna, jak w `node [layer=one]`, jeszcze nie działa
w dot-engine. W Graphvizie działa.

To, co nie ma `layer`, jest na wszystkich warstwach. Jest jeden wyjątek: węzeł jest pomijany,
jeśli wszystkie jego krawędzie są na innych warstwach. Węzły klastra nie przejmują jego warstwy.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Które warstwy rysować, zapisane tak samo jak `layer`. Pozostałych w ogóle nie ma w SVG.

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

## layersep i layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Inne znaki między nazwami, na wypadek gdyby same nazwy zawierały spację, dwukropek lub
przecinek. `layersep` jest dla `layers` i zakresów, a `layerlistsep` dla list.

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

Co jest rysowane najpierw. To, co przychodzi później, zakrywa to.

- **`breadthfirst`** rysuje węzeł, potem jego krawędzie, przechodząc przez graf.
- **`nodesfirst`** rysuje krawędzie na wierzchu wszystkich węzłów.
- **`edgesfirst`** rysuje węzły na wierzchu wszystkich krawędzi. Dobre dla wypełnionych węzłów na
  zatłoczonym rysunku.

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

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attr-types/layerRange/), udostępnianej na
licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
