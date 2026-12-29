---
description: Disegna le tue forme dietro il grafo
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Disegnare sullo sfondo

Puoi disegnare linee e forme dietro il grafo, con operazioni nel linguaggio usato dal formato
di output `xdot`.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Sta solo sul grafo. Le posizioni sono quelle del layout finito, in punti, con `0 0` in basso a
sinistra. Quindi devi sapere dove sono i nodi: prima esegui il layout e
[leggile dall'output](./results).

Il disegno non cresce per le forme. Ciò che sporge viene tagliato.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Se c'è un errore nelle operazioni, non viene disegnato nulla, e c'è un avviso.

## Le operazioni {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operazione | Disegna |
|---|---|
| `E x y w h`, `e x y w h` | Un'ellisse intorno a `x y`; `w` è metà della sua larghezza e `h` metà della sua altezza; `E` è riempita |
| `P n …`, `p n …` | Un poligono con `n` angoli, ciascuno una `x` e una `y`; `P` è riempito |
| `L n …` | Una linea che passa per `n` punti |
| `b n …`, `B n …` | Una curva con `n` punti di controllo; `b` è riempita |
| `C n -…` | Imposta il colore di riempimento |
| `c n -…` | Imposta il colore delle linee |
| `S n -…` | Imposta lo [stile](./line-styles#style) delle linee |

Per le ultime tre, `n` è il numero di lettere dopo il `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Il testo, l'operazione `T`, non viene disegnato. È così anche in Graphviz.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/outputs/canon/#xdot), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
