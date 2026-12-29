---
description: Podziel węzeł na pola
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rekordy

Rekord to prostokąt podzielony na pola, zapisane w całości w jednej etykiecie. Zapisuje się
go krótko, więc nadaje się do prostych tabel i struktur danych.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Do kolorów, obramowań lub stylów tekstu w pojedynczych polach użyj zamiast tego
[tabeli](./html-tables). Potrafi wszystko to, co rekord, i więcej.

## record i Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Różnią się tylko rogami, które w `Mrecord` są zaokrąglone.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Rekord jest zawsze takim prostokątem. `sides`, `peripheries` i pozostałe
[ustawienia wielokątów](./polygons) nic nie robią.

## Pola {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` rozdziela dwa pola.
- `{ … }` zmienia kierunek. Pola leżące obok siebie zaczynają leżeć jedno na drugim i
  odwrotnie. Nawiasy klamrowe można zagnieżdżać.
- `<name>` na początku pola nadaje mu nazwę. Krawędzie mogą wtedy do niego prowadzić, jako
  `node:name`. Nazwa nie jest widoczna.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Przy [`rankdir=LR`](./direction) wszystko jest obrócone: pola na początku leżą jedno na
drugim.

Aby zapisać jeden ze znaków `| { } < >` jako tekst, postaw przed nim `\`. Kilka spacji
liczy się jako jedna, chyba że każda ma przed sobą `\`. Jeśli brakuje nawiasu klamrowego,
pojawia się błąd, a węzeł pokazuje zamiast tego swoją nazwę. Polecenie `dot` z Graphviz
wtedy niczego nie rysuje.

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/shapes.html#record),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
