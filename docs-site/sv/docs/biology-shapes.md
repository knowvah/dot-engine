---
description: Rita en genetisk krets
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Former för syntetisk biologi

De här tjugo formerna följer SBOL Visual, en standard för att rita genetiska konstruktioner.
De flesta av dem sitter på en linje som står för DNA:t.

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

Texten ritas mitt i noden, ovanpå symbolen. Två inställningar förhindrar det: `labelloc=b`
sätter texten nertill, och en `height` på omkring `0.9` ger plats åt den. Exemplen nedan
använder dem. En `cds` har en ram, så dess text kan stå kvar i mitten.

## Gener {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Där avläsningen börjar, den del som kodar för ett protein (`cds`), där avläsningen slutar, och
en del som avläses men inte översätts (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Klyvning och stabilitet {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Ett kryss markerar en plats där RNA:t eller proteinet klyvs. En cirkel markerar en del som
håller det stabilt. Skaftet skiljer de två åt: det är prickat för RNA.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Att bygga DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Platsen där en primer binder, platsen där ett enzym klyver, och en del som skärmar av sina
grannar från varandra.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Ändarna på en bit {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Där den ena strängen är längre än den andra, i 5′- eller 3′-änden, eller där ingen av dem är
det.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Skarvar och signaturer {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Ärret där två bitar fogades ihop, och en sekvens som namnger sin upphovsman. En `signature`
har en ram, så dess text kan stå kvar i mitten.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Pilar {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Breda pilar med plats för text, åt höger och åt vänster. De är användbara även utanför
biologin.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
