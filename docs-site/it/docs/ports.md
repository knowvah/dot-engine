---
description: Fai partire o terminare un arco su un lato o un campo
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dove gli archi toccano un nodo

Un arco punta al centro di un nodo e si ferma al suo bordo. Puoi invece condurlo a un lato, o a
un campo di un [record](./records) o a una cella di una
[tabella](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port e node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Scrivi il posto dopo il nome del nodo, con i due punti:

- **`a:e`**, un lato: `n`, `e`, `s` e `w` per alto, destra, basso e sinistra, e `ne`, `se`,
  `sw` e `nw` per gli angoli.
- **`a:x`**, un campo o una cella, con il nome che ha lì.
- **`a:x:e`**, un lato di un campo o di una cella.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Altri due segni prendono il posto di un lato. `c` è il centro. Con `_`, che è il valore
predefinito, l'arco va al lato libero più vicino di un campo, o al centro del nodo.

Un lato mantiene il suo posto quando ruoti il disegno con [`rankdir`](./direction): `n` è
sempre in alto. Se quella porta non esiste, c'è un avviso, e l'arco va al nodo.

Con [`splines=ortho`](./routing#splines), gli archi non vanno a porte e lati.

## headport e tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Lo stesso come attributi: `headport` è dove l'arco termina, `tailport` dove comincia. Usali per
impostare il lato di molti archi in una volta.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Senza il nodo, un campo e un lato si scrivono `headport="x:e"`. Se un arco li ha entrambi,
`headport` prevale sul lato dopo il nome.

## headclip e tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Con `false`, l'arco non viene tagliato al bordo, ma prosegue fino al centro del nodo.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Non fa nulla a un'estremità dove hai scelto un lato.
