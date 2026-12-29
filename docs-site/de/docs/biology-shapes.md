---
description: Zeichnen Sie einen genetischen Schaltkreis
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formen der synthetischen Biologie

Diese zwanzig Formen folgen SBOL Visual, einem Standard zum Zeichnen genetischer Entwürfe.
Die meisten sitzen auf einer Linie, die für die DNA steht.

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

Der Text wird in der Mitte des Knotens gezeichnet, über dem Symbol. Zwei Einstellungen
verhindern das: `labelloc=b` setzt den Text nach unten, und eine `height` von etwa `0.9`
schafft Platz dafür. Die Beispiele unten verwenden sie. Ein `cds` hat einen Rahmen, sein Text
kann also in der Mitte bleiben.

## Gene {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Wo das Ablesen beginnt, der Teil, der für ein Protein codiert (`cds`), wo das Ablesen endet,
und ein Teil, der abgelesen, aber nicht übersetzt wird (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Schneiden und Stabilität {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Ein Kreuz markiert eine Stelle, an der die RNA oder das Protein geschnitten wird. Ein Kreis
markiert einen Teil, der sie stabil hält. Der Stiel unterscheidet die beiden: Er ist bei RNA
gepunktet.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## DNA zusammenbauen {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Die Stelle, an der ein Primer bindet, die Stelle, an der ein Enzym schneidet, und ein Teil,
der seine Nachbarn voneinander abschirmt.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Enden eines Stücks {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Wo ein Strang länger als der andere ist, am 5′- oder am 3′-Ende, oder wo keiner es ist.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Verbindungen und Signaturen {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Die Narbe, wo zwei Stücke verbunden wurden, und eine Sequenz, die ihren Urheber nennt. Eine
`signature` hat einen Rahmen, ihr Text kann also in der Mitte bleiben.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Pfeile {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Breite Pfeile mit Platz für Text, nach rechts und nach links. Sie sind auch außerhalb der
Biologie nützlich.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
