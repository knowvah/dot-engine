---
description: Börja eller avsluta en kant vid en sida eller ett fält
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Var kanter möter en nod

En kant pekar mot mitten av en nod och slutar vid dess kontur. Du kan leda den till en sida i
stället, eller till ett fält i en [record](./records) eller en cell i en
[tabell](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port och node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Skriv platsen efter nodens namn, med ett kolon:

- **`a:e`**, en sida: `n`, `e`, `s` och `w` för överst, höger, nederst och vänster, och `ne`,
  `se`, `sw` och `nw` för hörnen.
- **`a:x`**, ett fält eller en cell, med namnet som den har där.
- **`a:x:e`**, en sida av ett fält eller en cell.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Två tecken till kan stå i stället för en sida. `c` är mitten. Med `_`, som är standard, går
kanten till närmaste lediga sida av ett fält, eller till nodens mitt.

En sida behåller sin plats när du vrider ritningen med [`rankdir`](./direction): `n` är alltid
överst. Om det inte finns någon sådan port kommer en varning, och kanten går till noden.

Med [`splines=ortho`](./routing#splines) går kanter inte till portar och sidor.

## headport och tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Detsamma som attribut: `headport` är där kanten slutar, `tailport` där den börjar. Använd dem
för att ange sidan för många kanter på en gång.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Utan noden skrivs ett fält och en sida `headport="x:e"`. Om en kant har båda går `headport`
före sidan efter namnet.

## headclip och tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Med `false` klipps kanten inte av vid konturen, utan fortsätter till nodens mitt.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Det gör ingenting i en ände där du har valt en sida.
