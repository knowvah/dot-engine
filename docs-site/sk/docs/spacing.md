---
description: Rozložte uzly ďalej od seba alebo nechajte okraj okolo kresby
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rozostupy

Všetky tieto hodnoty sú v palcoch. Palec je 72 bodov, alebo 96 pixelov v prehliadači.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp a sfdp nemajú žiadne rozostupy na nastavenie. Tam rozhoduje dĺžka hrán:
pozrite [Dĺžka a váha hrán](./edge-length) a [Odstránenie prekrytí](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Najmenšie miesto medzi dvoma uzlami toho istého ranku.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

V **dot** je to najmenšie miesto medzi dvoma rankmi, od spodku jedného po vrch druhého.
Pridajte slovo `equally`, ak chcete rovnakú vzdialenosť medzi stredmi všetkých rankov, nech
sú uzly akokoľvek vysoké:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

V **twopi** je to vzdialenosť od jedného kruhu k ďalšiemu. Tu môžete napísať zoznam s `:`
medzi číslami. Prvé platí pre najvnútornejší kruh a posledné pre všetky nasledujúce:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot berie zo zoznamu len prvé číslo.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Prázdne miesto okolo kresby. Pri dvoch číslach, ako v `"1,0.2"`, je prvé pre ľavý a pravý
okraj, druhé pre horný a dolný.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` na grafe tiež pridáva miesto, ale to zostáva mimo pozadia.
