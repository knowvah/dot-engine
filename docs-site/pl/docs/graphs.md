---
description: Napisz graf i dowiedz się, co zawiera plik DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafy, węzły i krawędzie

Plik DOT opisuje jeden graf. Nazywasz węzły i podajesz, które są połączone. Silnik układu
decyduje, gdzie co trafia.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Nie musisz zapowiadać węzła przed użyciem: istnieje, gdy tylko go nazwiesz. Podziały wierszy
i spacje nic nie znaczą, podobnie jak średnik na końcu instrukcji.

## Skierowany czy nieskierowany {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Każdy plik zaczyna się od jednego z dwóch słów. W `digraph` krawędzie mają kierunek, zapisuje
się je jako `->` i dostają grot strzałki. W `graph` nie mają kierunku i zapisuje się je jako
`--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Tych dwóch zapisów nie można mieszać: `->` w `graph` to błąd, tak samo jak `--` w `digraph`.

Grafowi można nadać nazwę, jak w `digraph family { … }`. Nazwa nie pojawia się na rysunku. Te
słowa można pisać wielkimi literami lub nie. Nazw węzłów to nie dotyczy: `a` i `A` to dwa
węzły.

## Węzły {#syntax-node}

<KeywordFacts ids="syntax:node" />

Sama nazwa to węzeł. Nazwa jest też jego tekstem, chyba że nadasz mu
[etykietę](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Ponowne podanie nazwy węzła nie tworzy kolejnego. To ten sam węzeł i możesz coś do niego
dodać.

`node`, `edge`, `graph`, `digraph`, `subgraph` i `strict` mają własne znaczenie. Aby użyć
któregoś jako nazwy, [ujmij je w cudzysłów](./names#syntax-quoted-string).

## Kilka węzłów naraz {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Jeśli rozdzielisz węzły przecinkami, następujące po nich atrybuty dotyczą wszystkich z nich.
Dokumentacja Graphviz o tym nie wspomina.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Krawędzie {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Krawędź łączy dwa węzły. Zapisana dwa razy jest rysowana dwa razy; `strict` temu zapobiega.
Krawędź może też zaczynać się i kończyć w tym samym węźle.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Łańcuchy {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Ciąg węzłów z operatorem między każdymi dwoma tworzy wszystkie krawędzie w jednej
instrukcji. Atrybuty na końcu trafiają do każdej krawędzi łańcucha.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Grupy {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Nawiasy klamrowe oznaczają wszystkie węzły, które się w nich znajdują. Krawędź od grupy do
grupy łączy każdy węzeł pierwszej z każdym węzłem drugiej.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Dopuszcza jedną krawędź między dwoma węzłami, w każdym kierunku. Gdy zapiszesz krawędź
ponownie, jej atrybuty trafiają do krawędzi, która już istnieje. Pomaga to, gdy plik pisze
program i może się powtarzać.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Pusty graf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Graf, w którym nic nie ma, jest dozwolony. Rysunek też jest pusty. Aby zacząć, wpisz nazwę
między nawiasami klamrowymi.

```dot sample
graph {
}
```

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/lang.html),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
