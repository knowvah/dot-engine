---
description: Piirrä geneettinen piiri
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Synteettisen biologian muodot

Nämä kaksikymmentä muotoa noudattavat SBOL Visualia, geneettisten rakenteiden piirtämisen
standardia. Useimmat niistä ovat viivalla, joka esittää DNA:ta.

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

Teksti piirretään solmun keskelle, symbolin päälle. Kaksi asetusta estää sen: `labelloc=b`
sijoittaa tekstin alas, ja noin `0.9`:n `height` tekee sille tilaa. Alla olevat esimerkit
käyttävät niitä. `cds`-muodolla on kehys, joten sen teksti voi pysyä keskellä.

## Geenit {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Kohta, josta lukeminen alkaa, proteiinia koodaava osa (`cds`), kohta, johon lukeminen
päättyy, ja osa, joka luetaan mutta jota ei transloida (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Katkaisu ja vakaus {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Risti merkitsee kohtaa, josta RNA tai proteiini katkaistaan. Ympyrä merkitsee osaa, joka
pitää sen vakaana. Varsi erottaa nämä kaksi: RNA:lla se on pisteviiva.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## DNA:n rakentaminen {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Kohta, johon aluke sitoutuu, kohta, josta entsyymi katkaisee, ja osa, joka suojaa
naapureitaan toisiltaan.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Palan päät {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Kohta, jossa yksi juoste on toista pidempi 5′- tai 3′-päässä, tai jossa kumpikaan ei ole.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Liitokset ja allekirjoitukset {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Arpi kohdassa, jossa kaksi palaa on liitetty, ja sekvenssi, joka nimeää tekijänsä.
`signature`-muodolla on kehys, joten sen teksti voi pysyä keskellä.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Nuolet {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Leveät nuolet, joissa on tilaa tekstille, oikealle ja vasemmalle. Niistä on hyötyä myös
biologian ulkopuolella.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
