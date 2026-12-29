---
description: Vyplňte uzol, klaster alebo pozadie
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Výplne a prechody

Tvar je vyplnený len vtedy, keď o to požiadate pomocou `style=filled`. To je obvyklý dôvod,
prečo sa `fillcolor` nezobrazí.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Farba](./colors) vnútri tvaru, alebo zoznam farieb pre
[prechod](#gradient), [pruhy](#striped) alebo [výseky](#wedged). Na hrane je to farba
šípky.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled a unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` vyfarbí vnútro farbou `fillcolor`. Ak žiadna nie je, vezme `color`, a ak nie je
ani `color`, svetlosivú.

`unfilled` je predvolená hodnota. Nedokáže zrušiť `filled` v tom istom zozname.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Pozadie celej kresby alebo klastra. Nepotrebuje `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Pri klastri so `style=filled` namiesto neho platí `fillcolor`.

## Prechody {#gradient}

<KeywordFacts ids="color:gradient" />

Dve farby s `:` medzi nimi. Jedna prechádza do druhej, zľava doprava. Tretia farba sa
ignoruje, s varovaním.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Otočí prechod, v stupňoch proti smeru hodinových ručičiek. S `90` ide zdola nahor,
s `270` zhora nadol.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Prechod od stredu smerom von. Tvar vyplní sám, takže `filled` nepotrebujete. Na grafe
slúži pre `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Časti rôznej veľkosti {#weighted}

<KeywordFacts ids="color:weighted" />

Číslo za farbou, s `;`, hovorí, aká veľká je jej časť, od 0 do 1. To, čo zostane, si
rozdelia farby bez čísla.

V prechode to dá dve časti s ostrou hranicou. Na hrane to rozreže čiaru na úseky, jeden za
druhým:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Jeden pruh pre každú farbu. Len pre klastre a pre uzly, ktoré sú obdĺžniky. Iné tvary sa
nevyplnia a zobrazí sa varovanie.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Koláčový graf. Len pre uzly, ktoré sú kruhy alebo elipsy.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attr-types/colorList/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
