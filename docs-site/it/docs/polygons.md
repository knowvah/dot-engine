---
description: Disegna un poligono che non ha un nome
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# I tuoi poligoni

Se nessuna delle [forme con un nome](./shapes) va bene, imposta `shape=polygon` e indica
quanti lati vuoi. Puoi anche inclinarlo, restringerne un'estremità o ruotarlo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Tre di queste impostazioni, `sides`, `skew` e `distortion`, funzionano **solo** con
`shape=polygon`. Le altre funzionano con la maggior parte delle forme.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Il numero di lati. Con `0`, `1` o `2` ottieni un'ellisse.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Inclina il poligono: verso destra con un numero positivo, verso sinistra con uno negativo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Rende un'estremità più larga dell'altra: quella in alto con un numero positivo, quella in
basso con uno negativo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Ruota un nodo, in gradi, in senso antiorario. Il testo resta orizzontale. Non ha effetto su
`star`, `cylinder`, `plaintext` e sui record, né su un cerchio o un'ellisse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

Sul **grafo**, lo stesso nome fa un'altra cosa: `orientation=landscape` ruota l'intero
disegno di 90 gradi. Lo fa qualsiasi valore che inizi con una `l`.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Rende tutti i lati di uguale lunghezza. Il nodo diventa alto quanto è largo.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Con `regular=true`, un rettangolo è un quadrato e un'ellisse è un cerchio.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Il numero di contorni. `0` toglie il contorno.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Un cluster può avere un contorno o nessuno; un numero maggiore ne disegna comunque uno. I
record ne hanno sempre uno.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/shapes.html), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
