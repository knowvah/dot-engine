---
description: Rozdělte uzel na pole
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Záznamy (record)

Záznam (record) je obdélník rozdělený na pole, která se všechna píší do jednoho popisku.
Zapíše se krátce, proto se dobře hodí pro jednoduché tabulky a datové struktury.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Chcete-li barvy, ohraničení nebo styly textu v jednotlivých polích, použijte raději
[tabulku](./html-tables). Umí všechno, co záznam, a ještě víc.

## record a Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Liší se jen rohy, které jsou v `Mrecord` zaoblené.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Záznam je vždy tento obdélník. `sides`, `peripheries` a ostatní
[nastavení mnohoúhelníků](./polygons) nedělají nic.

## Pole {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` odděluje dvě pole.
- `{ … }` otočí směr. Pole vedle sebe se postaví nad sebe a naopak. Složené závorky můžete
  vkládat do složených závorek.
- `<name>` na začátku pole mu dá název. Hrany pak mohou směřovat k němu jako `node:name`.
  Název se nezobrazuje.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

S [`rankdir=LR`](./direction) je všechno otočené: pole začínají nad sebou.

Chcete-li napsat některý ze znaků `| { } < >` jako text, dejte před něj `\`. Několik mezer
se počítá jako jedna, pokud před každou není `\`. Chybí-li složená závorka, nastane chyba a
uzel místo popisku ukáže svůj název. Příkaz `dot` z Graphvizu pak nenakreslí nic.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/shapes.html#record), dostupné pod
licencí [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
