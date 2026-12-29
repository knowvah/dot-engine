---
description: Nakreslite genetický obvod
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tvary pre syntetickú biológiu

Týchto dvadsať tvarov sa riadi štandardom SBOL Visual na kreslenie genetických návrhov. Väčšina
z nich sedí na čiare, ktorá predstavuje DNA.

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

Text sa kreslí v strede uzla, cez symbol. Zabránia tomu dve nastavenia: `labelloc=b` umiestni
text dolu a `height` s hodnotou asi `0.9` mu urobí miesto. Ukážky nižšie ich používajú. `cds`
má rám, takže jeho text môže zostať v strede.

## Gény {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Kde sa začína čítanie, časť, ktorá kóduje proteín (`cds`), kde sa čítanie končí a časť, ktorá sa
číta, ale neprekladá (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Štiepenie a stabilita {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Krížik označuje miesto, kde sa štiepi RNA alebo proteín. Kruh označuje časť, ktorá ich udržiava
stabilné. Rozlišuje ich stopka: pre RNA je bodkovaná.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Zostavovanie DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Miesto, kde sa viaže primer, miesto, kde štiepi enzým, a časť, ktorá tieni svojich susedov
jedného pred druhým.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Konce úseku {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Kde je jedno vlákno dlhšie než druhé, na konci 5′ alebo 3′, alebo kde nie je dlhšie ani jedno.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Spoje a podpisy {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Jazva po spojení dvoch úsekov a sekvencia, ktorá pomenúva svojho tvorcu. `signature` má rám,
takže jeho text môže zostať v strede.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Šípky {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Široké šípky s miestom na text, doprava a doľava. Sú užitočné aj mimo biológie.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
