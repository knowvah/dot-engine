---
description: Metti un'immagine in un nodo
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Immagini nei nodi

Un nodo può mostrare un'immagine, con o senza un testo sopra.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Il valore è l'indirizzo dell'immagine, scritto nell'SVG così com'è. Due cose da sapere quando
usi dot-engine nella tua pagina:

- dot-engine non apre l'immagine, perciò il tuo programma deve dire quanto è grande.
  Altrimenti c'è un avviso, e nessuna immagine.
- Chi apre l'SVG deve poter raggiungere quell'indirizzo.

La guida mostra come fare entrambe le cose: [Immagini](/it/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Il nodo cresce per contenere l'immagine e mantiene la sua forma. L'etichetta viene disegnata
sopra l'immagine; `label=""` la omette. In un nodo rotondo, gli angoli dell'immagine
sporgono. I record e i point non mostrano immagini.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Per mettere il testo accanto all'immagine, usa una tabella con un
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Che cosa succede all'immagine in un nodo più grande di essa. Come impostazione predefinita
mantiene la sua dimensione. Con `true` cresce il più possibile senza cambiare le proporzioni.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Con `width`, `height` o `both` come valore, cresce solo lo spazio per l'immagine: in larghezza,
in altezza, o in entrambe. Un SVG non deforma un'immagine, che quindi può finire in alto o a
sinistra di quello spazio. È così anche in Graphviz. Usa `true`.

In un nodo con [`fixedsize=true`](./node-size#fixedsize) che è troppo piccolo, l'immagine si
riduce sempre. Con `imagescale=true` viene anche centrata.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Dove va l'immagine in un nodo più grande di essa: `t`, `m` o `b` per alto, metà o basso, poi
`l`, `c` o `r` per sinistra, centro o destra.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Insieme a [`labelloc`](./label-position#labelloc), mette il testo sotto l'immagine:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Un elenco di cartelle in cui Graphviz cerca un'immagine se `image` è solo il nome di un file,
senza `/`. dot-engine non apre alcun file, quindi qui questo attributo non ha effetto: scrivi
l'indirizzo completo in `image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile e custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Il modo più vecchio. `shapefile` fa dell'immagine la forma del nodo: un rettangolo grande
quanto l'immagine, qualunque cosa dica `shape`. Prevale anche su `image`.

Lo fa impostando `shape=custom`. Da sola, quella forma è un rettangolo vuoto, e c'è un
avviso.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Una forma per immagini in PostScript. Un SVG non può mostrarle, quindi non viene disegnato
nulla dove si trova il nodo. Gli archi vanno al suo centro. In Graphviz terminano al suo
bordo.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
