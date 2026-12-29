---
description: Regola il disegno di una rete
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: molle

neato tratta ogni coppia di nodi come se tra loro ci fosse una molla. Più archi stanno tra due
nodi, più lunga è la loro molla. Poi cerca il disegno in cui le molle sono meno in tensione.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

I nodi possono stare uno sopra l'altro. Per impedirlo, imposta
[`overlap=false`](./overlap). Quanto lungo debba essere un arco si imposta con
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Come cerca il disegno migliore.

- **`major`** è il modo abituale.
- **`KK`** è un modo più vecchio, e più lento. `Damping` funziona solo qui.
- **`sgd`** è un modo più nuovo.
- **`hier`** fa puntare gli archi verso il basso, più o meno, come fa dot.
- **`ipsep`** serve per [`diredgeconstraints`](#diredgeconstraints), e può anche tenere
  separati i nodi, con `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Un valore sconosciuto dà un avviso e conta come `major`. Le maiuscole contano: è `KK`, non
`kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Come trova la distanza tra due nodi.

- **`shortpath`**: lungo il percorso più breve sugli archi.
- **`circuit`**: più percorsi tra due nodi li avvicinano, come per la resistenza elettrica.
- **`subset`**: gli archi sono più lunghi tra nodi che hanno molti vicini, e pochi di essi in
  comune.
- **`mds`**: prende il tuo `len` come la distanza reale. Ogni arco dovrebbe averne uno.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

Con `2`, le distanze brevi contano più di quelle lunghe. Con `1` la differenza è minore. Altri
numeri danno un avviso.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Funziona con `mode=ipsep`. Con `diredgeconstraints=true`, gli archi puntano verso il basso. Con
`diredgeconstraints=hier`, i nodi vengono anche messi su livelli. In dot-engine, quel valore può
mettere un nodo a pochi punti di distanza da dove lo mette Graphviz.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

La distanza minima tra due livelli, per `mode=hier` e per `diredgeconstraints`, in pollici.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Quando fermarsi, al più tardi. Un numero piccolo mostra come nasce il disegno:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Si ferma quando un passo fa una differenza minore di questa. Un numero più grande è più veloce
e meno preciso.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Quanto si sposta un nodo a ogni passo. Solo per `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

La distanza tra nodi che nessun arco collega, in pollici. Solo per `mode=KK`. Gli altri modi
[compattano](./packing) le parti di un grafo, qualunque cosa dica questo attributo.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Per saperne di più

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), per `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), per `mode=KK`

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/model/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
