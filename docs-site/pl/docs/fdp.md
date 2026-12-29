---
description: Narysuj sieć, która ma klastry
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: sprężyny z klastrami

fdp przyciąga węzły do siebie wzdłuż krawędzi, a wszystkie pozostałe od siebie odpycha. Spośród
silników dla sieci tylko on trzyma [klastry](./clusters) razem.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Węzły się nie nakładają. W fdp krawędź może też
[kończyć się na klastrze](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Długość, jaką powinna mieć krawędź, w calach, jeśli nie ma własnego
[`len`](./edge-length#len). Większe `K` rozsuwa też wszystkie węzły dalej od siebie, więc inne
krawędzie również się wydłużają. Dotyczy całego grafu; w klastrze nic nie robi.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Jak daleko węzeł może się przesunąć w pierwszym kroku. Z każdym krokiem ta odległość maleje,
jak wtedy, gdy coś stygnie. Jeśli rysunek wygląda na splątany, spróbuj większej liczby.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), liczba kroków, działa również w fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Ustala ramkę klastra: lewą, dolną, prawą i górną stronę, w punktach.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Więcej informacji

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
