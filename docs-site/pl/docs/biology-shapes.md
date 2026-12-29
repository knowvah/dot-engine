---
description: Narysuj układ genetyczny
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kształty dla biologii syntetycznej

Te dwadzieścia kształtów jest zgodnych z SBOL Visual, standardem rysowania projektów
genetycznych. Większość z nich leży na linii, która oznacza DNA.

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

Tekst jest rysowany pośrodku węzła, na symbolu. Zapobiegają temu dwa ustawienia:
`labelloc=b` umieszcza tekst na dole, a `height` równe około `0.9` robi na niego miejsce.
Korzystają z nich przykłady poniżej. `cds` ma ramkę, więc jego tekst może zostać pośrodku.

## Geny {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Miejsce, w którym zaczyna się odczyt, część kodująca białko (`cds`), miejsce, w którym
odczyt się kończy, i część odczytywana, ale niepodlegająca translacji (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Cięcie i stabilność {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Krzyżyk oznacza miejsce, w którym RNA albo białko jest przecinane. Kółko oznacza część,
która utrzymuje jego stabilność. Rozróżnia je trzonek: dla RNA jest kropkowany.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Budowanie DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Miejsce, w którym przyłącza się starter, miejsce, w którym tnie enzym, i część, która
oddziela od siebie sąsiadów.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Końce odcinka {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Miejsce, w którym jedna nić jest dłuższa od drugiej, na końcu 5′ lub 3′, albo w którym
żadna nie jest dłuższa.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Łączenia i sygnatury {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Blizna w miejscu połączenia dwóch kawałków oraz sekwencja wskazująca ich twórcę.
`signature` ma ramkę, więc jego tekst może zostać pośrodku.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Strzałki {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Szerokie strzałki z miejscem na tekst, w prawo i w lewo. Przydają się też poza biologią.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
