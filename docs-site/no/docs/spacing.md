---
description: Spre nodene utover, eller gi plass rundt tegningen
sourceHash: 42d07fb79e651af7f505125fe49979e6f89139db0163b91ff8c50bfccf744735
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Avstander

Alle disse er i tommer. En tomme er 72 punkter, eller 96 piksler i en nettleser.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp og sfdp har ingen avstander å sette. Der bestemmer lengden på kantene: se
[Lengde og vekt for kanter](./edge-length) og [Fjerne overlapp](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Den minste avstanden mellom to noder i samme rang.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

I **dot** den minste avstanden mellom to ranger, fra bunnen av den ene til toppen av den andre.
Legg til ordet `equally` for å få samme avstand mellom midtpunktene i alle ranger, uansett
høyden på nodene:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

I **twopi** er det avstanden fra én sirkel til den neste. Her kan du skrive en liste, med `:`
mellom tallene. Det første er for den innerste sirkelen, og det siste gjelder for alle som
følger:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot tar bare det første tallet i en liste.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Den tomme plassen rundt tegningen. Med to tall, som i `"1,0.2"`, er det første for venstre og
høyre, det andre for topp og bunn.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` på grafen legger også til plass, men den blir utenfor bakgrunnen.
