---
description: De la două noduri la clustere și înregistrări, pas cu pas
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: primele desene

Acest tutorial începe cu două noduri și se încheie cu clustere, tabele și un desen mare. Nu
trebuie să știți nimic despre DOT. Modificați exemplele pe parcurs: desenul ține pasul, iar
**Resetați** aduce exemplul înapoi.

## Un prim graf

Un desen cu pași, apeluri sau dependențe are o direcție, așa că începe cu `digraph`, de la
„directed graph” (graf orientat). O săgeată creează o muchie de la un nod la altul.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Nu ați spus unde ajunge fiecare lucru. Motorul de aranjare, dot, a făcut asta: pune începutul
unei muchii deasupra sfârșitului ei. Un nod există de îndată ce îl numiți.

Un lanț scutește scrisul, iar acoladele duc la mai multe noduri deodată:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Ultima linie duce înapoi la început. dot întoarce o astfel de muchie cât timp caută nivelurile
și desenează săgeata în sensul corect. Mai multe despre ce poate conține un fișier:
[Grafuri, noduri și muchii](./graphs).

## Nume și etichete

Un nume este un singur cuvânt sau un text între ghilimele. Desenul arată numele, dacă nu
stabiliți un `label`. Atunci numele poate fi scurt, iar două noduri pot arăta același text.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Atributele precum `label` se scriu între paranteze drepte, după un nod sau o muchie. `\n`
într-o etichetă începe un rând nou. Vedeți [Etichete](./labels) pentru rest.

## Forme și culori

`shape` schimbă conturul, `style` felul în care este desenat, iar `color` culoarea. Puneți mai
multe între aceleași paranteze.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Pentru a stabili ceva pentru toate nodurile, scrieți `node [...]`, iar pentru toate muchiile
`edge [...]`. Aceasta este pentru ce vine **după**: aici, `ciornă` a venit prea devreme ca să
fie un dreptunghi.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Folosiți puține culori și schimbați câte un singur lucru. Pe o umplere închisă,
`fontcolor=white` se citește mai ușor. Tot ce puteți alege: [Formele nodurilor](./shapes),
[Linii și colțuri](./line-styles), [Vârfuri de săgeată](./arrows) și [Culori](./colors).

## De la stânga la dreapta

Un atribut pe o linie separată este pentru întregul graf. `rankdir=LR` face ca desenul să
meargă spre dreapta, ceea ce se potrivește adesea etichetelor lungi.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Noduri pe același nivel

dot așază nodurile pe niveluri, numite ranguri. Ca să aveți noduri unul lângă altul, puneți-le
între acolade cu `rank=same`. O cronologie funcționează așa: anii formează un lanț, iar fiecare
eveniment împarte rangul anului său.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Mai multe despre aceasta în [Ranguri](./ranks).

## Clustere

Pentru a desena un chenar în jurul unor noduri, puneți-le într-un `subgraph` al cărui nume
începe cu `cluster`. Cu orice alt nume, nu există chenar. `labeljust=l` pune titlurile în
stânga, ca să nu stea în calea muchiei.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

O muchie se poate termina și la chenar. Stabiliți `compound=true`, duceți muchia la un nod din
interior și numiți clusterul în `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Mai multe: [Clustere](./clusters) și [Muchii către clustere](./cluster-edges).

## Noduri cu câmpuri

Un nod cu `shape=record` este împărțit la fiecare `|` din eticheta sa. Dați unui câmp un nume
în `<…>`, iar o muchie se poate termina la el: scrieți nodul, două puncte și câmpul.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` face nodurile atât de joase cât permite textul lor. Pentru culori în celule
individuale sau celule care se întind pe mai multe rânduri, scrieți eticheta ca
[tabel](./html-tables). Vedeți și [Înregistrări (record)](./records) și
[Unde ating muchiile un nod](./ports).

## Când desenul crește

Acesta este un graf mai mare, cu clustere, un aspect comun și muchii între părți:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Acestea ajută când un desen devine aglomerat:

- **Spațiu.** `nodesep` este locul dintre noduri, `ranksep` locul dintre ranguri. Vedeți
  [Distanțe](./spacing).
- **Linii principale drepte.** O muchie cu un `weight` mare este păstrată scurtă și dreaptă.
  Vedeți [Lungimea și ponderea muchiilor](./edge-length#weight).
- **Mai puține linii.** `concentrate=true` unește muchiile care merg una lângă alta. Vedeți
  [Muchii paralele și comune](./parallel-edges#concentrate).
- **O dimensiune maximă.** Cu `size="6,4"`, un desen mai mare este micșorat până încape în
  6 pe 4 inch, cu tot cu text. Vedeți [Dimensiunea desenului](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Schimbați puțin și priviți desenul de fiecare dată. dot funcționează cel mai bine cu puține
reguli, iar o singură muchie în plus poate muta totul. Lucrează în patru pași, lucru util de
știut pentru a vedea ce poate face un atribut:

1. Dă fiecărui nod un rang. `rank`, `minlen` și `constraint` contează aici.
2. Ordonează nodurile fiecărui rang astfel încât să se intersecteze puține muchii.
3. Găsește pozițiile și păstrează muchiile scurte. `weight` și `nodesep` contează aici.
4. Desenează muchiile în jurul nodurilor. `splines` spune cum.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
îi explică în întregime.

## Ce urmează

- Pentru rețele sau orice lucru fără direcție, continuați cu
  [tutorialul neato](./tutorial-neato).
- Pentru a găsi un cuvânt-cheie, vedeți [Cuvinte-cheie de la A la Z](./a-z).
- Pentru a pune desene pe propriul site, vedeți [Alegerea unui plugin](./plugins). Pentru a le
  crea în propriul cod, vedeți [Primii pași](/ro/guide/getting-started).

*Acest tutorial este adaptat după
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) de Emden R. Gansner,
Eleftherios Koutsofios și Stephen North, parte a documentației Graphviz, sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
