---
description: Păstrați nodurile în ordinea în care le-ați scris
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ordinea într-un rang

dot caută ordinea în care se intersectează cele mai puține muchii. Dacă există mai multe,
contează ordinea în care ați scris nodurile. Așadar, numiți-le mai întâi, în ordinea dorită:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Poate ați citit că muchiile invizibile dintre nodurile unui rang le pun în ordine. Ele nu
răstoarnă o ordine pe care dot a găsit-o deja. Așa este și în Graphviz începând cu versiunea
16.1.1; înainte, funcționa.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Cu `out`, muchiile care pleacă dintr-un nod ar trebui să meargă de la stânga la dreapta în
ordinea în care le-ați scris. Cu `in`, la fel pentru muchiile care intră.

Adesea nu funcționează: nu poate răsturna o ordine pe care dot a găsit-o deja, și în
Graphviz începând cu versiunea 16.1.1. În schimb, numiți nodurile în ordinea dorită, ca mai
sus.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Pe graf, contează pentru toate nodurile. Pe un nod, contează pentru acela. Poate face ca mai
multe muchii să se intersecteze.

## group {#group}

<KeywordFacts ids="attribute:group" />

Muchiile dintre noduri din același grup sunt ținute drepte, iar celelalte lucruri sunt
ferite din calea lor. Valoarea este orice cuvânt doriți.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Ca să faceți o muchie mai dreaptă fără un grup, folosiți [`weight`](./edge-length#weight).

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attrs/ordering/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
