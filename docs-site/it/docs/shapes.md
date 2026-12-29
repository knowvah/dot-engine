---
description: Scegli una forma per un nodo
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Forme dei nodi

Un nodo è un'ellisse finché non dici altrimenti. Imposta `shape` su un nodo, oppure su tutti
con `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Altre forme hanno pagine proprie:
[file, database e componenti](./symbol-shapes),
[biologia sintetica](./biology-shapes), [poligoni](./polygons),
[record](./records) e [tabelle](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Il nodo cresce finché il suo testo non sta dentro il contorno. Perciò le forme con i lati
inclinati, come un triangolo o una stella, diventano molto più grandi di un rettangolo con lo
stesso testo. [Dimensioni dei nodi](./node-size) mostra come cambiare questo comportamento.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Scrivi i nomi esattamente come sono qui: `Box` non è `box`. Per un nome che non esiste
ottieni un rettangolo e un avviso.

## Rettangoli {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` e `rectangle` sono tre nomi per un'unica forma. Uno `square` ha i lati di
uguale lunghezza, quindi diventa alto quanto è largo il suo testo.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Forme rotonde {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` è un altro nome di `ellipse`. Un `egg` è più largo in basso.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Triangoli e rombi {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` in un nome significa capovolto. Un rombo si usa spesso per una decisione.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Quattro lati inclinati {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Nei diagrammi di flusso, un parallelogramma si usa spesso per input e output.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Da cinque a otto lati {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Per più lati, o per un poligono inclinato, vedi [i tuoi poligoni](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Case e stelle {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Senza contorno {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` e `none` sono la stessa cosa: solo il testo, con lo spazio attorno che avrebbe un
rettangolo. `plain` non ha alcuno spazio attorno, quindi gli archi arrivano fino al testo.
Usalo per le [tabelle](./html-tables). `underline` disegna una sola linea sotto.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

Il contorno ricompare in un caso: con [`style=filled`](./fills#filled), lo sfondo è un
rettangolo riempito.

## point {#point}

<KeywordFacts ids="shape:point" />

Un puntino, per un luogo dove gli archi si incontrano o dove inizia un grafo. Non mostra la
sua etichetta. Imposta `width` per ingrandirlo. Se imposti anche `height`, conta il minore
dei due.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Più contorni {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

I diagrammi delle macchine a stati usano un doppio cerchio per la fine. Per dare a un'altra
forma un secondo contorno, usa [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Contorni con linee aggiuntive {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Questi iniziano con una `M` maiuscola.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/shapes.html), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
