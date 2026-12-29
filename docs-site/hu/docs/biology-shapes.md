---
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
description: Rajzoljon genetikai áramkört
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# A szintetikus biológia alakzatai

Ez a húsz alakzat az SBOL Visual szabványt követi, amely genetikai tervek rajzolására szolgál.
Többségük egy vonalon ül, amely a DNS-t jelképezi.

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

A szöveg a csúcs közepére, a szimbólum tetejére rajzolódik. Két beállítás akadályozza meg ezt: a
`labelloc=b` alulra teszi a szöveget, a körülbelül `0.9` értékű `height` pedig helyet csinál
neki. Az alábbi példák ezeket használják. A `cds` kerettel rendelkezik, így a szövege középen
maradhat.

## Gének {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Ahol a leolvasás kezdődik, a fehérjét kódoló rész (`cds`), ahol a leolvasás megáll, és egy olyan
rész, amely leolvasódik, de nem fordítódik le (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Vágás és stabilitás {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

A kereszt azt a helyet jelöli, ahol az RNS vagy a fehérje elvágódik. A kör azt a részt jelöli,
amely stabilan tartja. A szár különbözteti meg a kettőt: RNS esetén pontozott.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## DNS építése {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Az a hely, ahová a primer kötődik, az a hely, ahol egy enzim vág, és egy rész, amely a
szomszédait megvédi egymástól.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Egy darab végei {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Ahol az egyik szál hosszabb a másiknál, az 5′ vagy a 3′ végen, vagy ahol egyik sem.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Illesztések és aláírások {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

A heg, ahol két darabot összeillesztettek, és egy szekvencia, amely megnevezi a készítőjét. A
`signature` kerettel rendelkezik, így a szövege középen maradhat.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Nyilak {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Széles nyilak, a szövegnek is jut bennük hely, jobbra és balra. A biológián kívül is
hasznosak.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
