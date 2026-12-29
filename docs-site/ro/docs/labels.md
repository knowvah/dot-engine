---
description: Scrieți textul unui nod, al unei muchii sau al grafului
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etichete

O etichetă este textul pe care îl vedeți. Un nod își arată numele până când îi dați o etichetă.
Muchiile, clusterele și graful nu au niciuna proprie.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Astfel, nodurile pot avea nume scurte, ușor de scris, și etichete lungi.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Textul vine în una din două forme. Între ghilimele este text simplu, cu codurile descrise mai
jos. Între `<` și `>` este [în stil HTML](./html-text), iar părți din el pot fi îngroșate sau
pot avea altă culoare.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` lasă nodul gol. Într-o [înregistrare](./records), eticheta împarte și nodul în
câmpuri.

## Rânduri noi {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Există trei coduri pentru un rând nou. Ele spun și unde ajunge rândul care **se termină**
acolo: `\n` la mijloc, `\l` la stânga și `\r` la dreapta.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Pentru text aliniat în întregime la stânga, încheiați și ultimul rând cu `\l`. Fără el, ultimul
rând este la mijloc.

Textul nu este niciodată împărțit în rânduri în locul dumneavoastră. O etichetă lungă dă un nod
lat.

## Nume în text {#type-escstring}

<KeywordFacts ids="type:escString" />

Unele coduri țin locul unui nume. Stabiliți o astfel de etichetă o singură dată, pentru toate
nodurile sau muchiile, și fiecare îl arată pe al său. Funcționează ca atare în etichete și
linkuri; într-un indiciu (tooltip), scrieți două bare oblice inverse. Țineți cursorul pe un nod
pentru a-i vedea indiciul.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Pentru a scrie o bară oblică inversă, folosiți două: `"C:\\temp"`.

## \N, \G și \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` este numele nodului. Funcționează doar la noduri.
- `\G` este numele grafului sau al clusterului căruia îi aparține o etichetă.
- `\L` este eticheta însăși. Este pentru linkuri și indicii, nu pentru etichete.

Într-un [indiciu](./links#tooltip), aceste coduri și `\E`, `\T` și `\H` au nevoie de
două bare oblice inverse: `\\N`. Cu una singură obțineți doar litera. La fel este și în
Graphviz.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T și \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Pentru muchii: `\T` este numele nodului de la coadă, `\H` al celui de la cap, iar `\E` sunt
ambele, cu operatorul între ele.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Caractere speciale {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Puteți scrie orice caracter așa cum este. Sau scrieți-l așa cum o face HTML, prin nume sau
număr: `&eacute;`, `&#945;`, `&#x3b1;`. Un nume care nu există rămâne cum l-ați scris.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Spune de unde măsoară `\l` și `\r`. În mod implicit, de la marginea nodului. Cu `true`, de la
rândul cel mai lat al textului, așa că rândurile rămân împreună.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Documentația Graphviz îl enumeră și pentru muchii, clustere și graf. Acolo nu face nimic.

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/docs/attr-types/escString/), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
