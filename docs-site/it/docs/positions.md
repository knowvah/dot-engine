---
description: Indica dove vanno i nodi, e fai solo disegnare
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Le tue posizioni

Puoi fissare alcuni nodi e lasciare che il motore posizioni gli altri. Oppure puoi dare tutte
le posizioni, e dot-engine disegna soltanto.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Dove si trova il centro di un nodo: `x,y`, con `y` verso l'alto. L'unità dipende dal motore.

- In **neato** e **fdp**, sono pollici. Il nodo parte da lì, ma si sposta. Con un `!` alla
  fine resta fermo.
- In **nop**, sono punti, e il nodo non si sposta mai.

Gli altri motori lo ignorano. Il disegno viene spostato in modo che cominci in basso a
sinistra, quindi contano solo le distanze.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Su un arco, `pos` contiene i punti della sua linea. Solo `nop2` li legge.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Lo stesso del `!`, ma per molti nodi in una volta.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Quante delle tue unità fanno un pollice. Con `72` puoi scrivere in punti.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop e nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Due nomi per un solo motore. Mantiene tutti i nodi dove sono e trova soltanto le linee degli
archi. Usalo per un grafo che ha già un layout, come nell'output di
[`dot`](./formats#dot). Se un nodo non ha `pos`, è un errore.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

L'equivalente in Graphviz è `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Mantiene anche le linee degli archi e le posizioni delle etichette, se il grafo le ha. Come
`neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Lascia i numeri come sono invece di spostare il disegno in basso a sinistra. In dot-engine
funziona solo con `nop`. In Graphviz funziona anche con neato. Lo vedi nei formati di testo,
dove ci sono le posizioni.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Dove si trovano i nodi prima che il motore cominci. Un altro avvio può dare un altro disegno.
Se il tuo sembra aggrovigliato, prova alcuni numeri.

- **Un numero** sparpaglia i nodi. Lo stesso numero dà lo stesso disegno.
- **`regular`** li mette su un cerchio.
- **`self`** fa trovare a neato un avvio da sé.
- **`random`**: in Graphviz, un disegno diverso ogni volta. In dot-engine, è sempre lo stesso.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Ruota il disegno in modo che il primo arco sia orizzontale, con il primo nodo a sinistra. Un
numero è invece l'angolo che l'arco riceve.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim e dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Quante dimensioni ha il layout. Con `3`, il motore ha più spazio per sbrogliare il grafo, e tu
vedi il risultato dall'alto. `dimen` è quante di esse vengono conservate per l'output. Se
imposti solo `dimen`, vale per entrambi.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

La terza coordinata, per `dim=3`. Viene scritta nell'output, ma un disegno non la mostra.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/pos/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
