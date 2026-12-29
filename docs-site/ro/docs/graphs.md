---
description: Scrieți un graf și aflați ce conține un fișier DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafuri, noduri și muchii

Un fișier DOT descrie un singur graf. Numiți nodurile și spuneți care sunt unite. Motorul de
aranjare hotărăște unde ajunge fiecare lucru.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Nu trebuie să anunțați un nod înainte de a-l folosi: există de îndată ce îl numiți. Sfârșiturile
de linie și spațiile nu înseamnă nimic, și nici un punct și virgulă la sfârșitul unei
instrucțiuni.

## Orientat sau neorientat {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Fiecare fișier începe cu unul dintre două cuvinte. Într-un `digraph` muchiile au o direcție, se
scriu `->` și primesc un vârf de săgeată. Într-un `graph` nu au niciuna și se scriu `--`.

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

Cele două nu se amestecă: `->` într-un `graph` este o eroare, la fel și `--` într-un `digraph`.

Puteți da grafului un nume, ca în `digraph family { … }`. Numele nu apare în desen. Aceste
cuvinte pot fi scrise cu majuscule sau nu. Numele nodurilor nu: `a` și `A` sunt două noduri.

## Noduri {#syntax-node}

<KeywordFacts ids="syntax:node" />

Un nume singur este un nod. Numele este și textul lui, dacă nu îi dați o
[etichetă](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Numirea din nou a unui nod nu creează altul. Este același nod și îi puteți adăuga lucruri.

`node`, `edge`, `graph`, `digraph`, `subgraph` și `strict` au un sens propriu. Pentru a folosi
unul ca nume, [puneți-l între ghilimele](./names#syntax-quoted-string).

## Mai multe noduri deodată {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Cu virgule între ele, atributele care urmează se aplică tuturor nodurilor. Documentația
Graphviz nu menționează acest lucru.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Muchii {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

O muchie unește două noduri. Scrisă de două ori, este desenată de două ori; `strict` împiedică
asta. O muchie poate și să înceapă și să se termine la același nod.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Lanțuri {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Un șir de noduri cu un operator între fiecare două creează toate muchiile într-o singură
instrucțiune. Atributele de la sfârșit se aplică fiecărei muchii din lanț.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Grupuri {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Acoladele țin locul tuturor nodurilor din ele. O muchie de la un grup la un grup unește fiecare
nod al unuia cu fiecare nod al celuilalt.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Permite o singură muchie între două noduri, în fiecare direcție. Când scrieți muchia din nou,
atributele ei se aplică muchiei deja existente. Aceasta ajută când un program scrie fișierul și
se poate repeta.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Un graf gol {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Un graf fără nimic în el este permis. Desenul este și el gol. Scrieți un nume între acolade
pentru a începe.

```dot sample
graph {
}
```

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/lang.html), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
