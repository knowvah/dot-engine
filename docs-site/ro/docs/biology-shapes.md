---
description: Desenați un circuit genetic
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Forme pentru biologia sintetică

Aceste douăzeci de forme urmează SBOL Visual, un standard pentru desenarea modelelor genetice.
Majoritatea stau pe o linie care reprezintă ADN-ul.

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

Textul este desenat în mijlocul nodului, peste simbol. Două setări previn asta: `labelloc=b`
pune textul jos, iar un `height` de aproximativ `0.9` îi face loc. Exemplele de mai jos le
folosesc. Un `cds` are o ramă, așa că textul lui poate rămâne în mijloc.

## Gene {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Locul unde începe citirea, partea care codifică o proteină (`cds`), locul unde se oprește
citirea și o parte care este citită, dar nu tradusă (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Tăiere și stabilitate {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

O cruce marchează un loc unde ARN-ul sau proteina este tăiată. Un cerc marchează o parte care
îl menține stabil. Tija le deosebește pe cele două: este punctată pentru ARN.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Construirea ADN-ului {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Locul unde se leagă un primer (amorsă), locul unde taie o enzimă și o parte care își protejează
vecinii unul de celălalt.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Capetele unei bucăți {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Unde o catenă este mai lungă decât cealaltă, la capătul 5′ sau 3′, sau unde niciuna nu este.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Îmbinări și semnături {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Cicatricea unde au fost unite două bucăți și o secvență care îl numește pe autorul ei. Un
`signature` are o ramă, așa că textul lui poate rămâne în mijloc.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Săgeți {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Săgeți late cu loc pentru text, spre dreapta și spre stânga. Sunt utile și în afara biologiei.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
