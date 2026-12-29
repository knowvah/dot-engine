---
description: Zabráňte tomu, aby sa uzly navzájom zakrývali
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Odstránenie prekrytí

Modulom neato, circo a twopi nevadí, keď sa uzly navzájom zakrývajú. Obvyklou príčinou sú veľké
popisky. `overlap=false` uzly odsunie od seba.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** nechá uzly tam, kde sú.
- **`false`** alebo **`prism`** ich odsunie od seba a zachová tvar kresby. Pre väčšinu
  grafov najlepšia voľba.
- **`scale`** zväčšuje všetky vzdialenosti, kým sa nič neprekrýva. **`scalexy`** to robí
  pre šírku a výšku zvlášť.
- **`compress`** urobí kresbu takú malú, aká môže byť bez prekrytí.
- **`vpsc`** a **`ortho`** posúvajú uzly len tak málo, ako treba, do strán alebo hore a
  dole.
- **`voronoi`** dá každému uzlu vlastnú oblasť. Je rýchly, ale stráca tvar.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot to nepotrebuje a ignoruje to. Neznáme slovo vyvolá varovanie a platí ako
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Koľko miesta nechať okolo každého uzla pri odstraňovaní prekrytí. Napíšte `+` a počet
bodov. Dve čísla, ako v `"+20,5"`, sú pre strany a pre priestor nad a pod uzlom.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Bez `+` číslo hovorí, o koľko sa uzly zväčšia: `0.5` pridá polovicu ich veľkosti.
S `overlap=false` číslo bez `+` nerobí nič.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Miesto medzi uzlom a hranami, ktoré ho obchádzajú, zapísané ako `sep`. Nechajte ho menšie
než `sep`, inak hrany nenájdu cestu pomedzi uzly. Potrebuje
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Vynásobí vzdialenosti predtým, než sa odstránia prekrytia. Uzly si zachovajú svoju
veľkosť. Dve čísla, ako v `"2,1"`, sú pre šírku a výšku.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Pre `prism`, ktorý najprv zmení mierku kresby a potom odstráni prekrytia. Číslo
nad nulou je samotná mierka. Číslo pod nulou sa vynásobí priemernou veľkosťou
uzla. S `0` sa mierka nemení, čo dáva tesnejší
výsledok.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Po `prism` sa kresba urobí taká malá, aká môže byť. `false` tento krok vynechá.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Pre `voronoi`: o koľko v každom kroku rastie plocha okolo kresby. `0.05` je päť
percent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/overlap/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
