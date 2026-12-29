---
description: Da due nodi a cluster e record, un passo alla volta
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: i tuoi primi disegni

Questo tutorial parte da due nodi e arriva a cluster, tabelle e un disegno grande. Non serve
sapere nulla di DOT. Modifica gli esempi man mano che procedi: il disegno si aggiorna, e
**Ripristina** riporta l'esempio com'era.

## Un primo grafo

Un disegno di passi, chiamate o dipendenze ha una direzione, perciò inizia con `digraph`, da
«directed graph», grafo orientato. Una freccia crea un arco da un nodo a un altro.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Non hai detto dove va ogni cosa. Ci ha pensato il motore di layout, dot: mette l'inizio di un
arco sopra la sua fine. Un nodo esiste appena lo nomini.

Una catena fa risparmiare battute, e le parentesi graffe portano a più nodi insieme:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

L'ultima riga torna all'inizio. dot gira al contrario un arco del genere mentre cerca i
livelli, e disegna la freccia nel verso giusto. Altro su ciò che un file può contenere:
[Grafi, nodi e archi](./graphs).

## Nomi ed etichette

Un nome è una parola, oppure un testo tra virgolette. Il disegno mostra il nome, a meno che
tu non imposti un `label`. Allora il nome può essere breve, e due nodi possono mostrare lo
stesso testo.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Gli attributi come `label` vanno tra parentesi quadre, dopo un nodo o un arco. `\n` in
un'etichetta inizia una nuova riga. Per il resto vedi [Etichette](./labels).

## Forme e colori

`shape` cambia il contorno, `style` il modo in cui è disegnato e `color` il colore. Mettine
diversi nelle stesse parentesi.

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

Per impostare qualcosa per tutti i nodi, scrivi `node [...]`, e per tutti gli archi
`edge [...]`. Vale per ciò che viene **dopo**: qui `bozza` è arrivato troppo presto per essere
un rettangolo.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Usa pochi colori e cambia una cosa alla volta. Su un riempimento scuro, `fontcolor=white` si
legge meglio. Tutto ciò che si può scegliere: [Forme dei nodi](./shapes),
[Linee e angoli](./line-styles), [Punte di freccia](./arrows) e [Colori](./colors).

## Da sinistra a destra

Un attributo su una riga a sé vale per l'intero grafo. `rankdir=LR` fa sviluppare il disegno
verso destra, cosa spesso adatta alle etichette lunghe.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Nodi sullo stesso livello

dot mette i nodi su livelli, chiamati ranghi. Per avere nodi affiancati, mettili tra
parentesi graffe con `rank=same`. Una linea del tempo funziona così: gli anni formano una
catena, e ogni evento condivide il rango del suo anno.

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

Altro su questo in [Ranghi](./ranks).

## Cluster

Per disegnare un riquadro attorno ad alcuni nodi, mettili in un `subgraph` il cui nome inizia
con `cluster`. Con qualsiasi altro nome, non c'è alcun riquadro. `labeljust=l` mette i titoli
a sinistra, dove non intralciano l'arco.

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

Un arco può anche terminare sul riquadro. Imposta `compound=true`, porta l'arco a un nodo
all'interno e indica il cluster in `lhead`:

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

Altro: [Cluster](./clusters) e [Archi verso i cluster](./cluster-edges).

## Nodi con campi

Un nodo con `shape=record` viene diviso a ogni `|` della sua etichetta. Dai un nome a un
campo in `<…>`, e un arco può terminare su di esso: scrivi il nodo, due punti e il campo.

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

`height=.1` rende i nodi bassi quanto il loro testo consente. Per colorare singole celle, o
per celle che occupano più righe, scrivi invece l'etichetta come [una tabella](./html-tables).
Vedi anche [Record](./records) e [Dove gli archi toccano un nodo](./ports).

## Quando il disegno cresce

Questo è un grafo più grande, con cluster, un aspetto comune e archi tra le parti:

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

Questi accorgimenti aiutano quando un disegno si affolla:

- **Spazio.** `nodesep` è lo spazio tra i nodi, `ranksep` lo spazio tra i ranghi. Vedi
  [Spaziatura](./spacing).
- **Linee principali dritte.** Un arco con un `weight` alto viene tenuto corto e dritto. Vedi
  [Lunghezza e peso degli archi](./edge-length#weight).
- **Meno linee.** `concentrate=true` unisce gli archi che corrono affiancati. Vedi
  [Archi paralleli e condivisi](./parallel-edges#concentrate).
- **Una dimensione massima.** Con `size="6,4"`, un disegno più grande viene rimpicciolito finché
  sta in 6 per 4 pollici, testo compreso. Vedi [Dimensioni del disegno](./drawing-size#size).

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

Cambia poco, e guarda il disegno ogni volta. dot funziona al meglio con poche regole, e un
arco in più può spostare tutto. Lavora in quattro passi, e saperlo aiuta a capire che cosa
può fare un attributo:

1. Assegna a ogni nodo un rango. Qui contano `rank`, `minlen` e `constraint`.
2. Ordina i nodi di ogni rango in modo che si incrocino pochi archi.
3. Trova le posizioni e tiene corti gli archi. Qui contano `weight` e `nodesep`.
4. Disegna gli archi attorno ai nodi. `splines` dice come.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
li spiega per intero.

## Come proseguire

- Per le reti, o per qualsiasi cosa senza direzione, prosegui con
  [il tutorial di neato](./tutorial-neato).
- Per trovare una parola chiave, vedi [Parole chiave dalla A alla Z](./a-z).
- Per mettere i disegni sul tuo sito, vedi [Scegliere un plugin](./plugins). Per crearli nel
  tuo codice, vedi [Primi passi](/it/guide/getting-started).

*Questo tutorial è adattato da
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) di Emden R. Gansner,
Eleftherios Koutsofios e Stephen North, parte della documentazione di Graphviz, distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
