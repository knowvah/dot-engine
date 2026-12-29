---
description: Riempi un nodo, un cluster o lo sfondo
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Riempimenti e sfumature

Una forma viene riempita solo se lo chiedi con `style=filled`. È questo il motivo abituale per
cui un `fillcolor` non si vede.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

Il [colore](./colors) all'interno di una forma, o un elenco di colori per una
[sfumatura](#gradient), per [strisce](#striped) o per [spicchi](#wedged). Su un arco, è il
colore della freccia.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled e unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` colora l'interno con `fillcolor`. Se non c'è, prende `color`, e se non c'è nemmeno
`color`, grigio chiaro.

`unfilled` è il valore predefinito. Non può annullare un `filled` nello stesso elenco.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Lo sfondo dell'intero disegno, o di un cluster. Non richiede `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Per un cluster con `style=filled`, conta invece `fillcolor`.

## Sfumature {#gradient}

<KeywordFacts ids="color:gradient" />

Due colori con `:` tra loro. L'uno passa nell'altro, da sinistra a destra. Un terzo colore
viene ignorato, con un avviso.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Ruota la sfumatura, in gradi in senso antiorario. Con `90` va dal basso verso l'alto, con `270`
dall'alto verso il basso.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Una sfumatura dal centro verso l'esterno. Riempie la forma da sé, quindi non ti serve `filled`.
Sul grafo, è per `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Parti di dimensioni diverse {#weighted}

<KeywordFacts ids="color:weighted" />

Un numero dopo un colore, con `;`, dice quanto è grande la sua parte, da 0 a 1. Ciò che resta è
diviso tra i colori senza numero.

In una sfumatura, questo dà due parti con un confine netto. Su un arco, taglia la linea in
pezzi, uno dopo l'altro:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Una striscia per ogni colore. Solo per i cluster e per i nodi che sono rettangoli. Le altre
forme non vengono riempite, e c'è un avviso.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Un grafico a torta. Solo per i nodi che sono cerchi o ellissi.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attr-types/colorList/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
