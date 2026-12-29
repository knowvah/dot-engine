---
description: Joonistage tuhandeid sõlmi
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: suured graafid

sfdp töötab nagu fdp, kuid joonistab kõigepealt lihtsama graafi ja täidab siis ülejäänu. See
teeb ta kiireks. Ta jätab klastrite raamid ära.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Suurte graafide jaoks kasutage väikseid sõlmi, näiteks [`point`](./shapes#point), ja ärge
kasutage silte. Väikesed erinevused arvudes võivad joonist pöörata või peegeldada, nii et see
võib näida Graphvizi omast erinev.

[`K`](./fdp#k), servade pikkus, toimib ka siin.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Kui tugevalt üksteisest kaugel olevad sõlmed teineteist eemale lükkavad. Suurem arv teeb
joonise vähem laiaks.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Liigutab sõlmi lõpus veel kord, et need oleksid ühtlasemalt jaotatud. Väärtused on eri
viisid seda teha; proovige, milline näeb parim välja.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Paneb ühe keskpunkti küljes rippuvad sõlmed ühtlasele ringile selle ümber.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Pöörab valmis joonist vastupäeva, kraadides. Tekst jääb püsti.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Kui täpselt ta liidab jõude üksteisest kaugel olevate sõlmede vahel. `fast` on kiirem ja
vähem täpne, `none` arvestab iga paari ja on aeglane.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Kui palju lihtsamaid graafe ta kõige rohkem enne joonistab. Väheste puhul on ta aeglasem.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Servasiltide jaoks, mille joonistate sõlmedena. Sõlm loeb sildiks, kui selle nimi algab
märkidega `|edgelabel|`. Väärtustega `3` või `4` läheb see keskele kahe sõlme vahele, mille
vahel see seisab. `1` ja `2` ainult tõmbavad seda sinna ega tee sageli midagi.

Ärge kasutage väärtust `1` ega `3` koos määranguga `overlap=prism`: dot-engine peatub siis
veaga ja Graphviz jookseb kokku.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Loe lisaks

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
