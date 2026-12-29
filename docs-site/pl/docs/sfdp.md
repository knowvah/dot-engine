---
description: Rysuj tysiące węzłów
sourceHash: 060b27abafc9f21a8db0adc96fc9f7ef2e426e69fffb956a1ddfe71656e727d5
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: duże grafy

sfdp działa jak fdp, ale najpierw rysuje prostszy graf, a potem uzupełnia resztę. Dzięki temu
jest szybki. Pomija ramki klastrów.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Dla dużych grafów używaj małych węzłów, takich jak [`point`](./shapes#point), i żadnych etykiet.
Małe różnice w liczbach mogą obrócić rysunek albo odbić go lustrzanie, więc może wyglądać
inaczej niż rysunek Graphviza.

[`K`](./fdp#k), długość krawędzi, działa również tutaj.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Jak mocno węzły położone daleko od siebie odpychają się nawzajem. Większa liczba sprawia, że
rysunek jest mniej rozległy.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Przesuwa węzły jeszcze raz na końcu, aby były rozłożone bardziej równomiernie. Wartości to różne
sposoby, aby to zrobić; sprawdź, który wygląda najlepiej.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Rozmieszcza węzły zawieszone na jednym środku w równym okręgu wokół niego.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Obraca gotowy rysunek, w stopniach przeciwnie do ruchu wskazówek zegara. Tekst pozostaje
pionowy.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Jak dokładnie sumuje siły między węzłami położonymi daleko od siebie. `fast` jest szybsze i mniej
dokładne, `none` liczy każdą parę i jest wolne.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Ile prostszych grafów rysuje najpierw, co najwyżej. Przy małej liczbie jest wolniejszy.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Dla etykiet krawędzi, które rysujesz jako węzły. Węzeł liczy się jako etykieta, jeśli jego nazwa
zaczyna się od `|edgelabel|`. Z `3` albo `4` trafia na środek między dwoma węzłami, pomiędzy
którymi stoi. `1` i `2` tylko go tam przyciągają i często nic nie robią.

W dot-engine `1` i `3` kończą się błędem, jeśli ustawisz też `overlap=prism`. Graphviz ulega
awarii.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Więcej informacji

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
