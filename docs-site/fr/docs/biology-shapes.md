---
description: Dessinez un circuit génétique
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formes de biologie synthétique

Ces vingt formes suivent SBOL Visual, une norme pour dessiner des constructions génétiques. La
plupart d’entre elles reposent sur une ligne qui représente l’ADN.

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

Le texte est dessiné au milieu du nœud, par-dessus le symbole. Deux réglages l’évitent :
`labelloc=b` place le texte en bas, et un `height` d’environ `0.9` lui fait de la place. Les
exemples ci-dessous les utilisent. Un `cds` a un cadre, son texte peut donc rester au milieu.

## Gènes {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

L’endroit où la lecture commence, la partie qui code une protéine (`cds`), l’endroit où la
lecture s’arrête, et une partie qui est lue mais pas traduite (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Coupure et stabilité {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Une croix marque un endroit où l’ARN ou la protéine est coupé. Un cercle marque une partie qui
en assure la stabilité. La tige distingue les deux : elle est en pointillés pour l’ARN.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Construire l’ADN {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

L’endroit où une amorce se fixe, l’endroit où une enzyme coupe, et une partie qui protège ses
voisines l’une de l’autre.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Extrémités d’un fragment {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Là où un brin est plus long que l’autre, à l’extrémité 5′ ou 3′, ou bien là où aucun ne l’est.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Jonctions et signatures {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

La cicatrice où deux fragments ont été joints, et une séquence qui nomme son auteur. Une
`signature` a un cadre, son texte peut donc rester au milieu.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Flèches {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Des flèches larges avec de la place pour du texte, vers la droite et vers la gauche. Elles sont
utiles aussi en dehors de la biologie.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
