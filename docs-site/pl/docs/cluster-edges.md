---
description: Zakończ krawędź na obramowaniu klastra
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Krawędzie do klastrów

Krawędź zawsze łączy dwa węzły. Aby wyglądała tak, jakby łączyła dwa klastry, poprowadź ją
między węzłem w jednym i węzłem w drugim i pozwól dot przyciąć ją na obramowaniach.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Potrzebne są trzy rzeczy:

1. `compound=true` na grafie.
2. Krawędź między dwoma prawdziwymi węzłami, po jednym w każdym klastrze.
3. `lhead`, `ltail` albo oba na tej krawędzi, z **nazwą** klastra. Nazwa to tutaj
   `cluster_bank`; `Bank` to tylko jego etykieta.

Robi to tylko silnik dot. Pozostałe rysują krawędź aż do węzła.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Włącza przycinanie dla całego grafu. Bez niego `lhead` i `ltail` nic nie robią i nie ma
ostrzeżenia. Usuń pierwszą linię z tego przykładu, aby zobaczyć, jak krawędź biegnie dalej do
`b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Klaster, w którym krawędź się kończy. Grot strzałki przesuwa się na jego obramowanie. Węzeł przy
głowie krawędzi musi być w tym klastrze, a węzeł przy ogonie nie może.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Jeśli nazwa jest błędna albo węzła nie ma w klastrze, dot rysuje krawędź aż do węzła i wypisuje
ostrzeżenie.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Klaster, w którym krawędź się zaczyna. Węzeł przy ogonie krawędzi musi być w tym klastrze,
a węzeł przy głowie nie może.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

W grafie nieskierowanym ogonem jest węzeł napisany jako pierwszy: w `a -- b` jest to `a`.

## Wybieraj węzeł uważnie

Układ krawędzi jest najpierw obliczany między dwoma węzłami, a potem jest ona przycinana.
Dlatego wybrany węzeł decyduje o tym, gdzie krawędź spotyka obramowanie. W szerokim klastrze
weź węzeł ze środka. Tutaj obie krawędzie kończą się na tym samym klastrze, ale w różnych
miejscach.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attrs/compound/), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
