---
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
description: Teiknaðu þúsundir hnúta
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: stór gröf

sfdp virkar eins og fdp, en það teiknar fyrst einfaldara graf og fyllir svo inn afganginn. Það
gerir það hraðvirkt. Það sleppir römmum klasa.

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

Fyrir stór gröf skaltu nota litla hnúta, svo sem [`point`](./shapes#point), og engin merki. Lítill
munur í tölunum getur snúið eða speglað teikningunni, svo hún getur litið öðruvísi út en sú frá
Graphviz.

[`K`](./fdp#k), lengd leggjanna, virkar líka hér.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Hve sterkt hnútar sem eru langt hver frá öðrum ýta hver öðrum frá sér. Hærri tala gerir
teikninguna mjórri.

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

Færir hnútana einu sinni enn í lokin, þannig að þeir dreifist jafnar. Gildin eru ólíkar leiðir
til þess; prófaðu hver lítur best út.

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

Raðar hnútunum sem hanga á einni miðju í jafnan hring umhverfis hana.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Snýr fullgerðri teikningu, í gráðum rangsælis. Textinn helst uppréttur.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Hve nákvæmlega það leggur saman kraftana milli hnúta sem eru langt hver frá öðrum. `fast` er
fljótlegra og ónákvæmara, `none` telur öll pör og er hægt.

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

Hve mörg einfaldari gröf það teiknar fyrst, í mesta lagi. Með fáum er það hægara.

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

Fyrir merki á leggjum sem þú teiknar sem hnúta. Hnútur telst merki ef nafn hans byrjar á
`|edgelabel|`. Með `3` eða `4` fer hann á miðjuna milli hnútanna tveggja sem hann stendur á
milli. `1` og `2` toga hann aðeins þangað, og gera oft ekkert.

Ekki nota `1` eða `3` með `overlap=prism`: þá stoppar dot-engine með villu, og Graphviz
hrynur.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Lesa meira

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
