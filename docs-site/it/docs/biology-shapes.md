---
description: Disegna un circuito genetico
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Forme per la biologia sintetica

Queste venti forme seguono SBOL Visual, uno standard per disegnare progetti genetici. La
maggior parte poggia su una linea che rappresenta il DNA.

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

Il testo viene disegnato al centro del nodo, sopra il simbolo. Due impostazioni lo evitano:
`labelloc=b` mette il testo in basso, e un `height` di circa `0.9` gli fa spazio. Gli esempi
qui sotto le usano. Un `cds` ha una cornice, quindi il suo testo può restare al centro.

## Geni {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Dove inizia la lettura, la parte che codifica una proteina (`cds`), dove la lettura si ferma,
e una parte che viene letta ma non tradotta (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Taglio e stabilità {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Una croce segna un punto in cui l'RNA o la proteina vengono tagliati. Un cerchio segna una
parte che li mantiene stabili. Il gambo distingue i due casi: è punteggiato per l'RNA.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Costruire il DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Il punto in cui si lega un primer, il punto in cui un enzima taglia, e una parte che scherma
le parti vicine l'una dall'altra.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Estremità di un frammento {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Dove un filamento è più lungo dell'altro, all'estremità 5′ o 3′, oppure dove nessuno dei due
lo è.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Giunzioni e firme {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

La cicatrice dove due frammenti sono stati uniti, e una sequenza che indica chi l'ha
prodotta. Una `signature` ha una cornice, quindi il suo testo può restare al centro.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Frecce {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Frecce larghe con spazio per il testo, verso destra e verso sinistra. Sono utili anche al di
fuori della biologia.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
