---
description: Udržte uzly v poradí, v akom ste ich napísali
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Poradie v ranku

dot hľadá poradie, v ktorom sa kríži najmenej hrán. Ak je takých viac, rozhoduje poradie,
v ktorom ste uzly napísali. Vymenujte ich teda najprv, v poradí, aké chcete:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Možno ste čítali, že neviditeľné hrany medzi uzlami jedného ranku ich usporiadajú.
Poradie, ktoré dot už našiel, neotočia. Aj v Graphvize je to tak od verzie 16.1.1;
predtým to fungovalo.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

S `out` by hrany, ktoré z uzla vychádzajú, mali ísť zľava doprava v poradí, v akom ste
ich napísali. S `in` to platí pre hrany, ktoré do uzla vchádzajú.

Často to nefunguje: nedokáže otočiť poradie, ktoré dot už našiel, a aj v Graphvize je to
tak od verzie 16.1.1. Namiesto toho vymenujte uzly v poradí, aké chcete, ako je
uvedené vyššie.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Na grafe platí pre všetky uzly. Na uzle platí pre ten jeden. Môže spôsobiť, že sa bude
krížiť viac hrán.

## group {#group}

<KeywordFacts ids="attribute:group" />

Hrany medzi uzlami tej istej skupiny sa držia rovné a ostatné veci im uhýbajú z cesty.
Hodnotou je ľubovoľné slovo.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Ak chcete hranu narovnať bez skupiny, použite [`weight`](./edge-length#weight).

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/ordering/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
