---
description: Mostra parti di un disegno, o disegna i nodi sopra gli archi
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Livelli di disegno e ordine di disegno

Con i livelli di disegno, un solo grafo dà diversi disegni che combaciano uno sopra l'altro.
Ciascuno mostra solo una parte, e ogni cosa mantiene il suo posto.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Cambia `layerselect` in `machines` in questo esempio per vedere l'altro livello di disegno.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

I nomi dei livelli di disegno, dal basso verso l'alto. Senza questo elenco sul grafo, `layer`
non fa nulla.

L'SVG ha un gruppo per ogni livello di disegno, con la classe `layer`, così uno script può
mostrarli e nasconderli. Un browser li mostra tutti, uno sopra l'altro. Ciascuno ha il suo
sfondo, quindi imposta `bgcolor=transparent` per vedere più dell'ultimo.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

Il livello di disegno su cui sta un nodo, un arco o un cluster. Il valore può essere:

- un nome, o il suo numero nell'elenco, a partire da 1
- un intervallo, come in `one:three`
- un elenco, come in `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Impostalo su ogni nodo: un valore predefinito, come in `node [layer=one]`, in dot-engine non
funziona ancora. In Graphviz sì.

Ciò che non ha `layer` sta su tutti. C'è un'eccezione: un nodo viene omesso se tutti i suoi
archi stanno su altri livelli di disegno. I nodi di un cluster non ne ereditano il livello di
disegno.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Quali livelli di disegno disegnare, scritti nello stesso modo di `layer`. Gli altri non sono
affatto presenti nell'SVG.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep e layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Altri segni tra i nomi, nel caso in cui i nomi stessi contengano uno spazio, i due punti o una
virgola. `layersep` è per `layers` e gli intervalli, `layerlistsep` per gli elenchi.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

Che cosa viene disegnato per primo. Ciò che viene dopo lo copre.

- **`breadthfirst`** disegna un nodo, poi i suoi archi, man mano che percorre il grafo.
- **`nodesfirst`** disegna gli archi sopra tutti i nodi.
- **`edgesfirst`** disegna i nodi sopra tutti gli archi. Va bene per nodi riempiti in un
  disegno affollato.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attr-types/layerRange/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
