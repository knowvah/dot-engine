---
description: Stabiliți un atribut pentru un singur element sau pentru tot ce urmează
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Setarea atributelor

Tot ce ține de aspectul unui graf este un atribut: un nume și o valoare. Puteți stabili unul
pentru un singur nod sau o singură muchie, pentru toate cele care urmează sau pentru întregul
graf.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Un atribut pe care Graphviz nu îl cunoaște este ignorat, fără avertisment. Dacă nu se întâmplă
nimic, verificați ortografia. Numele atributelor țin cont de majuscule și minuscule: `color`
funcționează, `Color` nu.

## Pentru un nod sau o muchie {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Puneți atributele între paranteze drepte după nod sau muchie. Între ele se pune o virgulă, un
punct și virgulă sau doar un spațiu.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Când stabiliți același atribut de două ori, contează ultimul.

## Mai multe liste {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

O listă după alta face același lucru ca o singură listă lungă. Programele care scriu DOT găsesc
asta mai ușor.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Pentru tot ce urmează {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` stabilește atribute pentru toate nodurile, `edge [ … ]` pentru toate muchiile, iar
`graph [ … ]` pentru graf și clusterele sale.

Ele contează **de la acea linie încolo**. Nodurile și muchiile deja existente nu se schimbă.
Aici `a` este creat înaintea liniei și rămâne cum era.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Ce stabiliți pentru un singur nod sau o singură muchie are prioritate față de ce stabiliți
pentru toate.

## Pentru graful însuși {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Fără paranteze, un atribut aparține grafului sau clusterului în care îl scrieți.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Un cluster preia atributele pe care le are graful în momentul în care începe clusterul. Deci
`color=red` la început colorează și bordurile clusterelor de sub el.

## Doar într-o parte {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Ce stabiliți pentru toate în interiorul unui `subgraph` se oprește la acolada de închidere.
Folosiți unul pentru a da stil unora dintre noduri. El însuși nu desenează nimic, decât dacă
este un [cluster](./clusters).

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

Cuvântul `subgraph` și un nume sunt opționale: `{ node [shape=box]; a; b }` face același lucru.
Un nod deja existent își păstrează aspectul când îl numiți din nou într-un subgraf.

## Da sau nu {#type-bool}

<KeywordFacts ids="type:bool" />

Atributele care sunt pornite sau oprite primesc `true` și `false`. Funcționează și `yes`, `no`
și numerele întregi, unde `0` înseamnă oprit. Orice altceva, cum ar fi `on`, contează ca
`false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/lang.html), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
