---
description: Metti un titolo sopra il disegno, o un'etichetta accanto a un nodo
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dove vanno le etichette

L'etichetta del grafo sta sotto il disegno, quella di un cluster in alto al suo interno e
quella di un nodo al suo centro. Puoi spostarle tutte.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Per le etichette sugli archi, vedi [Etichette degli archi](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

In alto o in basso: `t` è l'alto, `b` il basso e `c` il centro, che hanno solo i nodi. Su un
nodo si vede quando il nodo è più alto del suo testo.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Un cluster lo eredita dal grafo se il grafo lo imposta prima.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Sinistra o destra, per le etichette del grafo e dei cluster: `l`, `c` o `r`. Su un nodo non
ha effetto. Per quello, vedi [le nuove righe](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Una seconda etichetta, **accanto** al nodo o all'arco. Viene collocata dopo che il layout è
stato calcolato, dove c'è spazio, quindi non sposta nulla. Non puoi scegliere il lato.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Che cosa fare di un `xlabel` quando non c'è spazio. Come impostazione predefinita viene
disegnato comunque, sopra qualcos'altro. Con `false`, viene omesso, con un avviso.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Cambia `false` in `true` per vederlo.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/labelloc/), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
