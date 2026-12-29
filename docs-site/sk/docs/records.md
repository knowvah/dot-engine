---
description: Rozdeľte uzol na polia
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Záznamy (record)

Záznam (record) je obdĺžnik rozdelený na polia, ktoré sú všetky napísané v jednom popisku. Píše
sa krátko, takže sa dobre hodí na jednoduché tabuľky a dátové štruktúry.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Ak chcete farby, ohraničenia alebo štýly textu v jednotlivých poliach, použite radšej
[tabuľku](./html-tables). Dokáže všetko, čo záznam, a ešte viac.

## record a Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Tie dva sa líšia len rohmi, ktoré sú v `Mrecord` zaoblené.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Záznam je vždy tento obdĺžnik. `sides`, `peripheries` a ostatné
[nastavenia mnohouholníka](./polygons) nerobia nič.

## Polia {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` oddeľuje dve polia.
- `{ … }` otočí smer. Polia, ktoré boli vedľa seba, sa ocitnú nad sebou a naopak. Zložené
  zátvorky možno vkladať do seba.
- `<name>` na začiatku poľa mu dá názov. Hrany potom môžu viesť k nemu ako
  `node:name`. Názov sa nezobrazuje.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

S [`rankdir=LR`](./direction) je všetko otočené: polia sú na začiatku nad sebou.

Ak chcete niektorý zo znakov `| { } < >` napísať ako text, dajte pred neho `\`. Viacero medzier
sa počíta ako jedna, pokiaľ nemá každá pred sebou `\`. Ak chýba zložená zátvorka, nastane chyba
a uzol namiesto popisku zobrazí svoj názov. Príkaz `dot` z Graphvizu potom nenakreslí nič.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/shapes.html#record), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
