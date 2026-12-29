---
description: Rysuj pierścienie albo okręgi wokół środka
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo i twopi: okręgi

circo rysuje pierścienie. twopi rysuje jeden węzeł w środku, a pozostałe na okręgach wokół
niego.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Każda część grafu, w której węzły są połączone na więcej niż jeden sposób, staje się
pierścieniem. Dobre na przykład dla sieci komputerowych.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Najmniejsza odległość między węzłami, w calach. Mniejsza liczba daje mniejsze pierścienie. Nie
schodź poniżej 0: dot-engine przyjmuje wtedy `1`, a Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Umieszcza wszystkie węzły na jednym pierścieniu.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Węzły połączone krawędzią ze środkiem są na pierwszym okręgu, te oddalone o dwie krawędzie na
drugim i tak dalej. Odległość między okręgami to [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Węzeł w środku dla twopi i ten, od którego zaczyna circo. Bez tego atrybutu silnik szuka
dobrego. Na grafie podaj nazwę węzła; na węźle napisz `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Jeśli nie ma takiego węzła, silnik sam jakiś wybiera. W Graphvizie twopi wypisuje też
ostrzeżenie.

## Więcej informacji

- Dla circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  i [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Dla twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
