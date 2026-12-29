---
description: Etichetta un arco, o solo le sue estremità
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etichette degli archi

La [`label`](./labels#label) di un arco sta accanto alla sua metà. Può essercene anche una a
ciascuna estremità.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot fa spazio per `label`. Non ne fa per le etichette alle estremità, né per una
[`xlabel`](./label-position#xlabel), quindi queste possono coprire altre cose.

## headlabel e taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Il testo dove l'arco termina e dove comincia. Tienilo breve.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance e labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Spostano le etichette alle estremità. `labeldistance` è quanto distano dal nodo: `2` è il
doppio del solito. `labelangle` le ruota intorno all'estremità dell'arco, in gradi in senso
antiorario; `0` è sulla linea.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Se solo alcuni archi di un disegno di dot impostano questi attributi, un'etichetta di un altro
arco può risultare tagliata al bordo del disegno. Impostali per tutti gli archi per evitarlo.
In Graphviz questo non succede.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Il font delle etichette alle estremità. La `label` nel mezzo mantiene quello di
[`fontname`](./fonts#fontname), `fontsize` e `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Lascia che l'etichetta stia sopra altri archi e nodi. Il disegno può allora essere più stretto.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Sottolinea l'etichetta e la congiunge al suo arco con una linea, così che sia chiaro a quale
arco appartiene.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Scrive l'etichetta lungo l'arco. Funziona solo per `label`, e non per le etichette in stile
HTML. La documentazione di Graphviz non ne parla.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
