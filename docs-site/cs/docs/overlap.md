---
description: Zabraňte tomu, aby se uzly zakrývaly
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Odstranění překryvů

neato, circo a twopi dovolí, aby se uzly zakrývaly. Obvyklou příčinou jsou velké popisky.
`overlap=false` uzly odsune od sebe.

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

- **`true`** ponechá uzly tam, kde jsou.
- **`false`** nebo **`prism`** je odsune od sebe a zachová tvar kresby. Nejlepší volba pro
  většinu grafů.
- **`scale`** zvětšuje všechny vzdálenosti, dokud se nic nepřekrývá. **`scalexy`** to dělá
  zvlášť pro šířku a zvlášť pro výšku.
- **`compress`** udělá kresbu tak malou, jak jen to jde bez překryvů.
- **`vpsc`** a **`ortho`** posouvají uzly jen tak málo, jak je potřeba, do stran nebo nahoru
  a dolů.
- **`voronoi`** dá každému uzlu vlastní plochu. Rychlé, ale tvar se ztratí.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot to nepotřebuje a ignoruje to. Neznámé slovo vyvolá varování a platí jako `false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Kolik místa kolem každého uzlu ponechat, když se odstraňují překryvy. Napište `+` a počet bodů.
Dvě čísla, jako v `"+20,5"`, platí pro strany a pro místo nahoře a dole.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Bez `+` číslo udává, o kolik se uzly zvětší: `0.5` přidá polovinu jejich velikosti.
S `overlap=false` číslo bez `+` nedělá nic.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Místo mezi uzlem a hranami, které ho obcházejí, zapsané stejně jako `sep`. Nechte ho menší než
`sep`, jinak hrany nenajdou cestu. Vyžaduje [`splines`](./routing#splines).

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

Násobí vzdálenosti, než se odstraní překryvy. Uzly si ponechají velikost. Dvě čísla, jako
v `"2,1"`, platí pro šířku a výšku.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Pro `prism`, který nejprve změní měřítko kresby a potom odstraní překryvy. Číslo
nad nulou je samo to měřítko. Číslo pod nulou se násobí průměrnou velikostí
uzlu. S `0` se měřítko nemění, což dá těsnější
výsledek.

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

Po `prism` se kresba udělá tak malá, jak jen to jde. `false` to vynechá.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Pro `voronoi`: o kolik v každém kroku naroste plocha kolem kresby. `0.05` je pět procent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/overlap/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
