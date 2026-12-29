---
description: Disegna più archi tra due nodi, o uniscili
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Archi paralleli e condivisi

Scrivi un arco due volte, e gli archi sono due. Per averne uno solo, usa
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Il nome di un arco. Se scrivi di nuovo un arco con la stessa `key`, è lo stesso arco, e lo
modifichi. Senza una `key` sarebbe un secondo arco.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Deve stare sull'arco stesso; in `edge [key=x]` non fa nulla. In un grafo `strict` non può
creare un secondo arco.

## Più linee per un solo arco {#parallel}

<KeywordFacts ids="color:parallel" />

Un elenco di colori, con `:` tra loro, disegna una linea per ciascuno, una accanto all'altra.
La freccia ha il primo colore.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` lascia un vuoto, il che dà una linea doppia.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Unisce gli archi che per un tratto vanno nella stessa direzione. In dot, condividono quella
parte.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

In tutti i motori, due archi tra gli stessi nodi diventano uno, e questo mantiene il colore del
primo. In dot, `a -> b` e `b -> a` diventano una sola linea con due frecce. Lì, gli archi con
etichette diverse restano separati.

## samehead e sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Gli archi con la stessa `samehead` si incontrano in un punto dove terminano, e quelli con la
stessa `sametail` partono da un punto. Il valore è una parola a tua scelta.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Prende il posto di una [porta](./ports) a quell'estremità.
