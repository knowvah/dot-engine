---
description: Mondja meg, hová kerüljenek a csúcsok, és csak rajzoltasson
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Saját pozíciók

Néhány csúcsot rögzíthet, a többit pedig a motorral helyeztetheti el. Vagy megadhatja az
összes pozíciót, és akkor a dot-engine csak rajzol.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Hol van egy csúcs középpontja: `x,y`, ahol az `y` felfelé mutat. A mértékegység a motortól
függ.

- A **neato** és az **fdp** motorban hüvelyk. A csúcs onnan indul, de elmozdul. Ha a végén
  `!` áll, ott marad.
- A **nop** motorban pont, és a csúcs soha nem mozdul el.

A többi motor figyelmen kívül hagyja. A rajz úgy tolódik el, hogy bal alul kezdődjön, ezért
csak a távolságok számítanak.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Élen a `pos` a vonal pontjait tartalmazza. Ezt csak a `nop2` olvassa.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Ugyanaz, mint a `!`, de sok csúcsra egyszerre.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Hány Ön által használt egység tesz ki egy hüvelyket. A `72` értékkel pontokban írhat.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop és nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Egy motor két neve. Minden csúcsot ott hagy, ahol van, és csak az élek vonalait keresi meg.
Olyan gráfhoz használja, amelynek már van elrendezése, mint a [`dot`](./formats#dot)
kimenetében. Ha egy csúcsnak nincs `pos` attribútuma, az hiba.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

A Graphvizben ugyanez a `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Az élek vonalait és a címkék helyét is megtartja, ha a gráfban megvannak. Ugyanaz, mint a
`neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

A számokat úgy hagyja, ahogy vannak, ahelyett hogy a rajzot bal alulra tolná. A
dot-engine-ben ezt csak a `nop` teszi meg; a neato figyelmen kívül hagyja, a Graphvizben
viszont nem. A szöveges formátumokban látszik, ahol a pozíciók vannak.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Hol vannak a csúcsok, mielőtt a motor elindul. Egy másik kezdés másik rajzot adhat. Ha az Öné
kuszának látszik, próbáljon ki néhány számot.

- **Egy szám** szétszórja a csúcsokat. Ugyanaz a szám ugyanazt a rajzot adja.
- A **`regular`** körre teszi őket.
- A **`self`** hatására a neato maga keres kezdést.
- **`random`**: a Graphvizben minden alkalommal más rajz. A dot-engine-ben mindig ugyanaz.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Úgy forgatja el a rajzot, hogy az első él vízszintes legyen, az első csúccsal balra. Ha
számot ad meg, az él helyette azt a szöget kapja.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim és dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Hány dimenziós az elrendezés. A `3` értékkel a motornak több helye van a gráf
kibogozására, és az eredményt felülről látja. A `dimen` azt adja meg, hány dimenzió marad meg
a kimenetben. Ha csak a `dimen` értéket állítja be, mindkettőre érvényes.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

A harmadik koordináta, `dim=3` esetén. Bekerül a kimenetbe, de a rajz nem mutatja.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attrs/pos/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
