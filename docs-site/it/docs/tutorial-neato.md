---
description: Disegna reti, e correggi lunghezze e sovrapposizioni, passo dopo passo
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: disegnare reti

I computer di una rete, o le persone che si conoscono, non hanno un sopra e un sotto. Per
questi grafi c'è neato. Questo tutorial mostra come usarlo, e come aiutarlo quando un disegno
non è ancora buono. Se DOT è nuovo per te, comincia da
[i tuoi primi disegni](./tutorial-dot).

## Un grafo senza frecce

Scrivi `graph` invece di `digraph`, e `--` invece di `->`. `layout=neato` sceglie il motore.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Etichette, forme, colori e font funzionano come in dot. Non ci sono livelli, quindi
`rankdir` e `rank` non fanno nulla.

Puoi anche omettere `layout` e scegliere il motore dove disegni il grafo, come fanno gli
esempi qui sotto. [Scegliere un motore di layout](./engines) spiega come.

## Molle

neato immagina una molla tra ogni coppia di nodi. Più archi servono per andare dall'uno
all'altro, più lunga è la molla. Poi sposta i nodi finché le molle sono il più possibile
rilassate. Così i nodi vicini nel grafo sono vicini nel disegno, e gli archi hanno all'incirca
la stessa lunghezza.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Archi più lunghi e più corti

`len` è la lunghezza che un arco dovrebbe avere, in pollici. Senza, è `1`. Qui, un arco è
lungo il doppio degli altri:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato si avvicina il più possibile, ma anche le altre molle tirano.

Un arco con `style=invis` non viene disegnato, ma la sua molla c'è. Usane uno per tenere due
nodi insieme, o separati. Il `weight` di un arco qui non fa nulla, a meno che tu non imposti
anche `mode=KK`. Vedi [Lunghezza e peso degli archi](./edge-length).

## Un altro avvio

neato parte da posizioni che sembrano casuali, ma che sono ogni volta le stesse. Perciò lo
stesso testo dà lo stesso disegno. Se si incrociano archi che non avrebbero motivo di farlo,
prova un altro avvio: un numero, o `self`, che prima calcola un layout veloce. Togli qui
`start=self`, e due archi si incrociano:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

È normale provare alcuni numeri e tenere il disegno migliore.
[Altro su `start`](./positions#start).

## Posizioni fisse

`pos` dice dove si trova un nodo, in pollici, prima verso destra e poi verso l'alto. Con un
`!` alla fine il nodo resta lì. neato trova le posizioni per gli altri.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Usalo per una mappa, o per tenere i nodi importanti dove chi legge se li aspetta.
[Le tue posizioni](./positions) dice di più.

## Nodi uno sopra l'altro

neato guarda il centro di ogni nodo, non le sue dimensioni. Le etichette grandi possono
quindi coprirsi a vicenda. `overlap=false` allontana i nodi in un secondo momento, e `sep`
dice quanto spazio lasciare intorno a loro.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Eliminare le sovrapposizioni](./overlap) elenca gli altri modi.

## Archi che girano intorno ai nodi

Gli archi sono linee rette, anche dove c'è un nodo in mezzo. Con `splines=true` gli girano
intorno. Per questo servono nodi che non si sovrappongono: se si sovrappongono, imposta anche
`overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Instradamento degli archi](./routing) mostra gli altri tipi di linee.

## Tutto insieme

Questo disegno mostra che cosa tiene una scuola nel suo database: i rettangoli sono cose, le
ellissi sono ciò che si sa di esse, e i rombi dicono come sono collegate tra loro.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Come proseguire

- **Più di qualche centinaio di nodi?** [sfdp](./sfdp) è fatto per i grafi grandi.
- **Un anello, o anelli intorno a un centro?** Vedi [circo e twopi](./circo-twopi).
- **Un controllo più fine:** [neato](./neato) ha le impostazioni per come cerca, e per quando
  si ferma.
- **Sul tuo sito:** [Scegliere un plugin](./plugins).

Il metodo è descritto in
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Questo tutorial è adattato da
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) di Stephen C. North,
parte della documentazione di Graphviz, distribuita con licenza
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
