---
description: Een kant aan een zijde of een veld laten beginnen of eindigen
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Waar kanten een knoop raken

Een kant wijst naar het midden van een knoop en stopt bij zijn rand. U kunt hem in plaats
daarvan naar één zijde leiden, of naar een veld van een [record](./records) of een cel van
een [tabel](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port en node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Schrijf de plaats na de naam van de knoop, met een dubbele punt:

- **`a:e`**, een zijde: `n`, `e`, `s` en `w` voor boven, rechts, onder en links, en `ne`,
  `se`, `sw` en `nw` voor de hoeken.
- **`a:x`**, een veld of een cel, met de naam die het daar heeft.
- **`a:x:e`**, een zijde van een veld of een cel.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Twee andere tekens nemen de plaats van een zijde in. `c` is het midden. Met `_`, de
standaardwaarde, gaat de kant naar de dichtstbijzijnde vrije zijde van een veld, of naar het
midden van de knoop.

Een zijde behoudt haar plaats wanneer u de tekening draait met [`rankdir`](./direction): `n`
is altijd de bovenkant. Als zo'n poort niet bestaat, komt er een waarschuwing, en gaat de
kant naar de knoop.

Met [`splines=ortho`](./routing#splines) gaan kanten niet naar poorten en zijden.

## headport en tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Hetzelfde als attributen: `headport` is waar de kant eindigt, `tailport` waar hij begint.
Gebruik ze om de zijde voor veel kanten tegelijk in te stellen.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Zonder de knoop schrijft u een veld en een zijde als `headport="x:e"`. Als een kant
beide heeft, gaat `headport` vóór de zijde na de naam.

## headclip en tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Met `false` wordt de kant niet bij de rand afgesneden, maar loopt hij door tot het midden
van de knoop.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Het doet niets aan een uiteinde waar u een zijde hebt gekozen.
