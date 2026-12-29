---
description: Tegn en genetisk krets
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Former for syntetisk biologi

Disse tjue formene følger SBOL Visual, en standard for å tegne genetiske konstruksjoner.
De fleste av dem sitter på en linje som står for DNA-et.

```dot sample
digraph {
  node [labelloc=b, height=0.9]
  p [shape=promoter, label="on"]
  r [shape=ribosite, label="cut"]
  c [shape=cds, label="gfp", labelloc=c]
  t [shape=terminator, label="stop"]
  { rank=same; p -> r -> c -> t }
}
```

Teksten tegnes midt i noden, oppå symbolet. To innstillinger hindrer det: `labelloc=b`
setter teksten nederst, og en `height` på omtrent `0.9` gir plass til den. Eksemplene
nedenfor bruker dem. En `cds` har en ramme, så teksten kan bli stående i midten.

## Gener {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Der avlesningen begynner, delen som koder for et protein (`cds`), der avlesningen stopper,
og en del som leses, men ikke translateres (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Kutting og stabilitet {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Et kryss markerer et sted der RNA-et eller proteinet kuttes. En sirkel markerer en del som
holder det stabilt. Stilken skiller de to fra hverandre: den er prikket for RNA.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Bygge DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Stedet der en primer binder seg, stedet der et enzym kutter, og en del som skjermer naboene
sine fra hverandre.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Endene på et stykke {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Der den ene tråden er lengre enn den andre, i 5′- eller 3′-enden, eller der ingen av dem er
det.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Skjøter og signaturer {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Arret der to stykker ble skjøtt sammen, og en sekvens som navngir opphavspersonen. En
`signature` har en ramme, så teksten kan bli stående i midten.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Piler {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Brede piler med plass til tekst, mot høyre og mot venstre. De er nyttige utenfor biologien
også.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
