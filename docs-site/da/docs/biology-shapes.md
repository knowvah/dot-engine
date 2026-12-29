---
description: Tegn et genetisk kredsløb
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Former til syntetisk biologi

Disse tyve former følger SBOL Visual, en standard for tegning af genetiske designs. De
fleste af dem sidder på en linje, der står for DNA'et.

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

Teksten tegnes midt i knuden, oven på symbolet. To indstillinger forhindrer det:
`labelloc=b` sætter teksten forneden, og en `height` på omkring `0.9` giver plads til den.
Eksemplerne nedenfor bruger dem. En `cds` har en ramme, så dens tekst kan blive i midten.

## Gener {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Hvor aflæsningen starter, den del, der koder for et protein (`cds`), hvor aflæsningen
stopper, og en del, der aflæses, men ikke translateres (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Klipning og stabilitet {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Et kryds markerer et sted, hvor RNA'et eller proteinet klippes. En cirkel markerer en del,
der holder det stabilt. Stilken skelner mellem de to: den er prikket for RNA.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Opbygning af DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Stedet, hvor en primer binder, stedet, hvor et enzym klipper, og en del, der skærmer sine
naboer fra hinanden.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Enderne af et stykke {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Hvor den ene streng er længere end den anden, i 5′- eller 3′-enden, eller hvor ingen af dem
er det.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Samlinger og signaturer {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Arret, hvor to stykker blev sat sammen, og en sekvens, der navngiver sin skaber. En
`signature` har en ramme, så dens tekst kan blive i midten.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Pile {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Brede pile med plads til tekst, mod højre og mod venstre. De er også nyttige uden for
biologien.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
