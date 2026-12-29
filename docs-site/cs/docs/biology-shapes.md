---
description: Nakreslete genetický obvod
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tvary pro syntetickou biologii

Těchto dvacet tvarů se řídí standardem SBOL Visual pro kreslení genetických návrhů. Většina
z nich sedí na čáře, která představuje DNA.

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

Text se kreslí doprostřed uzlu, přes symbol. Tomu zabrání dvě nastavení: `labelloc=b` dá
text dolů a `height` kolem `0.9` pro něj udělá místo. Ukázky níže je používají. `cds` má
rámeček, takže jeho text může zůstat uprostřed.

## Geny {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Kde začíná čtení, část, která kóduje protein (`cds`), kde čtení končí, a část, která se
čte, ale nepřekládá (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Štěpení a stabilita {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Křížek označuje místo, kde se štěpí RNA nebo protein. Kroužek označuje část, která ho
udržuje stabilní. Oba druhy rozliší stopka: pro RNA je tečkovaná.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Stavba DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Místo, kam se váže primer, místo, kde štěpí enzym, a část, která od sebe odstiňuje své
sousedy.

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

Kde je jedno vlákno delší než druhé, na 5′ nebo 3′ konci, nebo kde delší není žádné.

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

Jizva po spojení dvou úseků a sekvence, která jmenuje svého tvůrce. `signature` má rámeček,
takže jeho text může zůstat uprostřed.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Šipky {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Široké šipky s místem pro text, doprava a doleva. Hodí se i mimo biologii.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
