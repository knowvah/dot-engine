---
description: Ustaw atrybut na jednej rzeczy albo na wszystkim, co następuje dalej
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ustawianie atrybutów

Wszystko, co dotyczy wyglądu grafu, to atrybut: nazwa i wartość. Możesz ustawić go na
jednym węźle lub krawędzi, na wszystkich, które następują dalej, albo na całym grafie.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Atrybut, którego Graphviz nie zna, jest ignorowany bez ostrzeżenia. Jeśli nic się nie
dzieje, sprawdź pisownię. W nazwach atrybutów wielkość liter ma znaczenie: `color` działa,
`Color` nie.

## Na jednym węźle lub krawędzi {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Umieść atrybuty w nawiasach kwadratowych po węźle lub krawędzi. Między nimi stawia się
przecinek, średnik albo samą spację.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Gdy ustawisz ten sam atrybut dwa razy, liczy się ostatni.

## Kilka list {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Jedna lista po drugiej działa tak samo jak jedna długa lista. Programom, które piszą DOT,
jest tak łatwiej.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Na wszystkim, co następuje dalej {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` ustawia atrybuty wszystkich węzłów, `edge [ … ]` wszystkich krawędzi, a
`graph [ … ]` grafu i jego klastrów.

Obowiązują **od tego wiersza w dół**. Węzły i krawędzie, które już istnieją, się nie
zmieniają. Tutaj `a` powstaje przed tym wierszem i pozostaje takie, jakie było.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

To, co ustawisz na jednym węźle lub krawędzi, ma pierwszeństwo przed tym, co ustawisz dla
wszystkich.

## Na samym grafie {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Bez nawiasów atrybut należy do grafu albo do klastra, w którym go zapisano.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Klaster przejmuje atrybuty, które graf ma w chwili, gdy klaster się zaczyna. Dlatego
`color=red` na początku koloruje też obramowania klastrów poniżej.

## Tylko w jednej części {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

To, co ustawisz dla wszystkich wewnątrz `subgraph`, przestaje obowiązywać przy zamykającym
go nawiasie klamrowym. Użyj podgrafu, aby nadać styl niektórym węzłom. Sam niczego nie
rysuje, chyba że jest [klastrem](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Słowo `subgraph` i nazwa są opcjonalne: `{ node [shape=box]; a; b }` działa tak samo. Węzeł,
który już istnieje, zachowuje wygląd, gdy podasz jego nazwę ponownie w podgrafie.

## Tak lub nie {#type-bool}

<KeywordFacts ids="type:bool" />

Atrybuty, które można włączyć lub wyłączyć, przyjmują `true` i `false`. Działają też `yes`,
`no` i liczby całkowite, gdzie `0` oznacza wyłączenie. Wszystko inne, na przykład `on`,
liczy się jako `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/lang.html),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
