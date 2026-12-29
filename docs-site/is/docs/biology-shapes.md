---
description: Teiknaðu erfðarás
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lögun fyrir tilbúna líffræði

Þessi tuttugu form fylgja SBOL Visual, staðli um teikningu erfðahönnunar. Flest þeirra
sitja á línu sem stendur fyrir DNA-ið.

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

Textinn er teiknaður í miðjum hnútnum, ofan á tákninu. Tvær stillingar koma í veg fyrir
það: `labelloc=b` setur textann neðst og `height` upp á um `0.9` gefur honum pláss. Dæmin
hér fyrir neðan nota þær. `cds` hefur ramma, svo texti þess má vera í miðjunni.

## Gen {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Þar sem lestur hefst, hlutinn sem kóðar fyrir prótín (`cds`), þar sem lestur stöðvast og
hluti sem er lesinn en ekki þýddur (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Klipping og stöðugleiki {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Kross merkir stað þar sem RNA-ið eða prótínið er klippt. Hringur merkir hluta sem heldur
því stöðugu. Stilkurinn greinir þetta tvennt að: hann er punktaður fyrir RNA.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Að byggja DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Staðurinn þar sem vísir (primer) bindst, staðurinn þar sem ensím klippir og hluti sem
skermar nágranna sína hvorn frá öðrum.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Endar á bút {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Þar sem annar þátturinn er lengri en hinn, á 5′- eða 3′-endanum, eða þar sem hvorugur er
það.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Samskeyti og undirskriftir {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Örið þar sem tveir bútar voru tengdir saman og röð sem nefnir höfund sinn. `signature`
hefur ramma, svo texti þess má vera í miðjunni.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Örvar {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Breiðar örvar með plássi fyrir texta, til hægri og til vinstri. Þær nýtast líka utan
líffræðinnar.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
