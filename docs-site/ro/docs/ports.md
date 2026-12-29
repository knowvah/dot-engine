---
description: Începeți sau terminați o muchie la o latură sau la un câmp
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Unde ating muchiile un nod

O muchie indică spre centrul unui nod și se oprește la bordura lui. O puteți duce în schimb
la o latură sau la un câmp al unei [înregistrări](./records) ori la o celulă a unui
[tabel](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port și node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Scrieți locul după numele nodului, cu două puncte:

- **`a:e`**, o latură: `n`, `e`, `s` și `w` pentru sus, dreapta, jos și stânga, iar `ne`,
  `se`, `sw` și `nw` pentru colțuri.
- **`a:x`**, un câmp sau o celulă, după numele pe care îl are acolo.
- **`a:x:e`**, o latură a unui câmp sau a unei celule.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Încă două semne iau locul unei laturi. `c` este centrul. Cu `_`, care este valoarea
implicită, muchia merge la cea mai apropiată latură liberă a unui câmp sau la centrul
nodului.

O latură își păstrează locul când rotiți desenul cu [`rankdir`](./direction): `n` este
întotdeauna sus. Dacă nu există un astfel de port, apare un avertisment, iar muchia merge la
nod.

Cu [`splines=ortho`](./routing#splines), muchiile nu merg la porturi și laturi.

## headport și tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Același lucru ca atribute: `headport` este locul unde se termină muchia, `tailport` de unde
începe. Folosiți-le ca să stabiliți latura pentru multe muchii deodată.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Fără nod, un câmp și o latură sunt `headport="x:e"`. Dacă o muchie le are pe amândouă,
`headport` are prioritate față de latura de după nume.

## headclip și tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Cu `false`, muchia nu este tăiată la bordură, ci continuă până la centrul nodului.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Nu face nimic la un capăt unde ați ales o latură.
