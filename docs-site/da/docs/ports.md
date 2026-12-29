---
description: Lad en kant starte eller slutte ved en side eller et felt
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hvor kanter rører en knude

En kant peger mod midten af en knude og stopper ved dens kantlinje. Du kan i stedet føre den
til en bestemt side eller til et felt i en [record](./records) eller en celle i en
[tabel](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port og node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Skriv stedet efter knudens navn, med et kolon:

- **`a:e`**, en side: `n`, `e`, `s` og `w` for top, højre, bund og venstre, og `ne`, `se`,
  `sw` og `nw` for hjørnerne.
- **`a:x`**, et felt eller en celle, ved det navn, det har der.
- **`a:x:e`**, en side af et felt eller en celle.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

To tegn mere kan stå i stedet for en side. `c` er midten. Med `_`, som er standarden, går
kanten til den nærmeste frie side af et felt eller til midten af knuden.

En side beholder sin plads, når du drejer tegningen med [`rankdir`](./direction): `n` er altid
toppen. Hvis der ikke er en sådan port, kommer der en advarsel, og kanten går til knuden.

Med [`splines=ortho`](./routing#splines) går kanter ikke til porte og sider.

## headport og tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Det samme som attributter: `headport` er, hvor kanten slutter, `tailport`, hvor den starter.
Brug dem til at sætte siden for mange kanter på én gang.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Uden knuden skrives et felt og en side som `headport="x:e"`. Hvis en kant har begge, vinder
`headport` over siden efter navnet.

## headclip og tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Med `false` skæres kanten ikke af ved kantlinjen, men fortsætter til midten af knuden.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Den gør ingenting i en ende, hvor du har valgt en side.
