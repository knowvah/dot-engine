---
description: Împiedicați nodurile să se acopere între ele
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Eliminarea suprapunerilor

Pentru neato, circo și twopi nu contează dacă nodurile se acoperă între ele. Cauza obișnuită
sunt etichetele mari. `overlap=false` depărtează nodurile.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** lasă nodurile unde sunt.
- **`false`** sau **`prism`** le depărtează și păstrează forma desenului. Cea mai bună
  alegere pentru majoritatea grafurilor.
- **`scale`** mărește toate distanțele până când nimic nu se suprapune. **`scalexy`** face
  asta separat pentru lățime și înălțime.
- **`compress`** face desenul cât de mic poate fi fără suprapuneri.
- **`vpsc`** și **`ortho`** mută nodurile cât mai puțin, în lateral sau în sus și în jos.
- **`voronoi`** dă fiecărui nod o zonă proprie. Rapid, dar pierde forma.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot nu are nevoie de el și îl ignoră. Un cuvânt necunoscut dă un avertisment și contează ca
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Cât loc să rămână în jurul fiecărui nod când sunt eliminate suprapunerile. Scrieți un `+` și
un număr de puncte. Două numere, ca în `"+20,5"`, sunt pentru laturi și pentru sus și jos.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Fără `+`, numărul spune cu cât sunt mărite nodurile: `0.5` adaugă jumătate din dimensiunea
lor. Cu `overlap=false`, un număr fără `+` nu face nimic.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Locul dintre un nod și muchiile care îl ocolesc, scris ca `sep`. Păstrați-l mai mic decât
`sep`, altfel muchiile nu găsesc nicio cale de trecere. Are nevoie de
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Înmulțește distanțele, înainte de eliminarea suprapunerilor. Nodurile își păstrează
dimensiunea. Două numere, ca în `"2,1"`, sunt pentru lățime și înălțime.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Pentru `prism`, care mai întâi scalează desenul și apoi elimină suprapunerile. Un număr peste
zero este chiar factorul de scalare. Unul sub zero este înmulțit cu dimensiunea medie a unui
nod. Cu `0` nu se scalează nimic, ceea ce dă un rezultat mai strâns.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

După `prism`, desenul este făcut cât de mic poate fi. `false` omite acest pas.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Pentru `voronoi`: cât de mult crește la fiecare pas zona din jurul desenului. `0.05`
înseamnă cinci la sută.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attrs/overlap/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
