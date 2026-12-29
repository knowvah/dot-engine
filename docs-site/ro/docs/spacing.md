---
description: Răsfirați nodurile sau lăsați o margine în jurul desenului
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Distanțe

Toate acestea sunt în inchi. Un inch este 72 de puncte, sau 96 de pixeli într-un browser.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp și sfdp nu au distanțe de stabilit. Acolo, lungimea muchiilor hotărăște: vedeți
[Lungimea și ponderea muchiilor](./edge-length) și
[Eliminarea suprapunerilor](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Spațiul minim dintre două noduri de același rang.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

În **dot**, spațiul minim dintre două ranguri, de la partea de jos a unuia la partea de sus a
celuilalt. Adăugați cuvântul `equally` ca să obțineți aceeași distanță între centrele tuturor
rangurilor, oricare ar fi înălțimea nodurilor:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

În **twopi**, este distanța de la un cerc la următorul. Aici puteți scrie o listă, cu `:`
între numere. Primul este pentru cercul cel mai din interior, iar ultimul contează pentru
toate cele care urmează:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot ia numai primul număr dintr-o listă.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Spațiul gol din jurul desenului. Cu două numere, ca în `"1,0.2"`, primul este pentru stânga
și dreapta, al doilea pentru sus și jos.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` pe graf adaugă de asemenea spațiu, dar acesta rămâne în afara fundalului.
