---
description: Joonistage geeniahel
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Sünteetilise bioloogia kujundid

Need kakskümmend kujundit järgivad SBOL Visualit, geneetiliste konstruktsioonide
joonistamise standardit. Enamik neist asub joonel, mis tähistab DNA-d.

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

Tekst joonistatakse sõlme keskele, sümboli peale. Kaks sätet hoiavad selle ära:
`labelloc=b` paneb teksti alla ja `height` umbes väärtusega `0.9` teeb sellele ruumi. Allpool
olevad näited kasutavad neid. Kujul `cds` on raam, seega võib selle tekst jääda keskele.

## Geenid {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Koht, kus lugemine algab, valku kodeeriv osa (`cds`), koht, kus lugemine lõpeb, ja osa, mida
loetakse, kuid ei transleerita (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Lõikamine ja stabiilsus {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Rist märgib kohta, kus RNA või valk lõigatakse läbi. Ring märgib osa, mis hoiab seda
stabiilsena. Vars eristab neid kaht: RNA puhul on see punktiirjoonega.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## DNA ehitamine {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Koht, kuhu praimer seondub, koht, kus ensüüm lõikab, ja osa, mis varjab oma naabreid
üksteise eest.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Tüki otsad {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Koht, kus üks ahel on teisest pikem, 5′- või 3′-otsas, või koht, kus kumbki ei ole.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Liited ja allkirjad {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Arm, kus kaks tükki ühendati, ja järjestus, mis nimetab selle tegija. Kujul `signature` on
raam, seega võib selle tekst jääda keskele.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Nooled {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Laiad nooled, milles on ruumi tekstile, paremale ja vasakule. Need on kasulikud ka
väljaspool bioloogiat.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
