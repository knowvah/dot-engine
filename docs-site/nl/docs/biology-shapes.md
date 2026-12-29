---
description: Teken een genetisch circuit
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vormen voor synthetische biologie

Deze twintig vormen volgen SBOL Visual, een standaard voor het tekenen van genetische
ontwerpen. De meeste zitten op een lijn die voor het DNA staat.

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

De tekst wordt in het midden van de knoop getekend, boven op het symbool. Twee instellingen
voorkomen dat: `labelloc=b` zet de tekst onderaan, en een `height` van ongeveer `0.9` maakt
er ruimte voor. De voorbeelden hieronder gebruiken ze. Een `cds` heeft een kader, dus zijn
tekst kan in het midden blijven.

## Genen {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Waar het aflezen begint, het deel dat voor een eiwit codeert (`cds`), waar het aflezen stopt,
en een deel dat wordt afgelezen maar niet vertaald (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Knippen en stabiliteit {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Een kruis markeert een plek waar het RNA of het eiwit wordt geknipt. Een cirkel markeert een
deel dat het stabiel houdt. De steel onderscheidt de twee: die is gestippeld voor RNA.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## DNA bouwen {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

De plek waar een primer bindt, de plek waar een enzym knipt, en een deel dat zijn buren van
elkaar afschermt.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Uiteinden van een stuk {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Waar de ene streng langer is dan de andere, aan het 5′- of het 3′-uiteinde, of waar geen van
beide dat is.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Verbindingen en handtekeningen {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Het litteken waar twee stukken zijn samengevoegd, en een sequentie die de maker noemt. Een
`signature` heeft een kader, dus zijn tekst kan in het midden blijven.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Pijlen {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Brede pijlen met ruimte voor tekst, naar rechts en naar links. Ze zijn ook buiten de
biologie nuttig.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
