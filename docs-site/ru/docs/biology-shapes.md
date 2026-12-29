---
description: Нарисуйте генетическую схему
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Формы для синтетической биологии

Эти двадцать форм следуют SBOL Visual, стандарту изображения генетических конструкций.
Большинство из них стоят на линии, обозначающей ДНК.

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

Текст рисуется в середине узла, поверх символа. Этому мешают две настройки: `labelloc=b`
помещает текст внизу, а `height` около `0.9` освобождает для него место. Они используются в
примерах ниже. У `cds` есть рамка, поэтому его текст может оставаться в середине.

## Гены {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Место, где начинается считывание, участок, кодирующий белок (`cds`), место, где считывание
заканчивается, и участок, который считывается, но не транслируется (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Разрезание и стабильность {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Крестик отмечает место, где разрезается РНК или белок. Кружок отмечает участок, который
сохраняет его стабильным. Различить их позволяет ножка: для РНК она точечная.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Сборка ДНК {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Место, где связывается праймер, место, где разрезает фермент, и участок, который
отгораживает своих соседей друг от друга.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Концы фрагмента {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Место, где одна цепь длиннее другой, на 5′- или на 3′-конце, или где ни одна не длиннее.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Стыки и подписи {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

Шов в месте соединения двух фрагментов и последовательность, называющая создателя. У
`signature` есть рамка, поэтому её текст может оставаться в середине.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Стрелки {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Широкие стрелки с местом для текста, вправо и влево. Они пригодятся и за пределами
биологии.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
