---
description: Start eller avslutt en kant på en side eller i et felt
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hvor kanter treffer en node

En kant peker mot midten av en node og stopper ved omrisset. Du kan i stedet føre den til én
side, eller til et felt i en [record](./records) eller en celle i en
[tabell](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port og node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Skriv stedet etter navnet på noden, med et kolon:

- **`a:e`**, en side: `n`, `e`, `s` og `w` for topp, høyre, bunn og venstre, og `ne`, `se`, `sw`
  og `nw` for hjørnene.
- **`a:x`**, et felt eller en celle, ved navnet det har der.
- **`a:x:e`**, en side av et felt eller en celle.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

To tegn til kan stå i stedet for en side. `c` er midten. Med `_`, som er standardverdien, går
kanten til den nærmeste ledige siden av et felt, eller til midten av noden.

En side beholder plassen sin når du dreier tegningen med [`rankdir`](./direction): `n` er alltid
toppen. Hvis det ikke finnes en slik port, kommer det en advarsel, og kanten går til noden.

Med [`splines=ortho`](./routing#splines) går kantene ikke til porter og sider.

## headport og tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Det samme som attributter: `headport` er der kanten ender, `tailport` der den starter. Bruk dem
for å sette siden for mange kanter på en gang.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Uten noden er et felt og en side `headport="x:e"`. Hvis en kant har begge, går `headport` foran
siden etter navnet.

## headclip og tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Med `false` kuttes ikke kanten ved omrisset, men går videre til midten av noden.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Den gjør ingenting i en ende der du har valgt en side.
