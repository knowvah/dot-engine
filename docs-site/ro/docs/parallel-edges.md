---
description: Desenați mai multe muchii între două noduri sau uniți-le
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Muchii paralele și comune

Scrieți o muchie de două ori și există două muchii. Ca să aveți numai una, folosiți
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Numele unei muchii. Dacă scrieți din nou o muchie cu același `key`, este aceeași muchie, iar
dumneavoastră o modificați. Fără un `key`, ar fi o a doua.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Trebuie să fie pe muchia însăși; în `edge [key=x]` nu face nimic. Într-un graf `strict` nu
poate crea o a doua muchie.

## Mai multe linii pentru o muchie {#parallel}

<KeywordFacts ids="color:parallel" />

O listă de culori, cu `:` între ele, desenează câte o linie pentru fiecare, una lângă alta.
Săgeata are prima culoare.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` lasă un gol, ceea ce dă o linie dublă.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Unește muchiile care merg o vreme pe același drum. În dot, ele au acea porțiune în comun.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

În toate motoarele, două muchii între aceleași noduri devin una, care păstrează culoarea
primei. În dot, `a -> b` și `b -> a` devin o singură linie cu două săgeți. Acolo, muchiile cu
etichete diferite rămân separate.

## samehead și sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Muchiile cu același `samehead` se întâlnesc într-un punct unde se termină, iar cele cu
același `sametail` pornesc dintr-un punct. Valoarea este orice cuvânt doriți.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Ia locul unui [port](./ports) la acel capăt.
