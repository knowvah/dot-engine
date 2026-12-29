---
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
description: Byrjaðu eða endaðu legg á hlið eða reit
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hvar leggir snerta hnút

Leggur vísar á miðju hnúts og stoppar við jaðar hans. Þú getur í staðinn leitt hann að einni
hlið, eða að reit í [færslu](./records) eða reit í [töflu](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port og node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Skrifaðu staðinn á eftir nafni hnútsins, með tvípunkti:

- **`a:e`**, hlið: `n`, `e`, `s` og `w` fyrir efst, hægri, neðst og vinstri, og `ne`, `se`,
  `sw` og `nw` fyrir hornin.
- **`a:x`**, reitur, eftir nafninu sem hann hefur þar.
- **`a:x:e`**, hlið á reit.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Tvö tákn til viðbótar geta komið í stað hliðar. `c` er miðjan. Með `_`, sem er sjálfgildið, fer
leggurinn að næstu lausu hlið reits, eða að miðju hnútsins.

Hlið heldur stað sínum þegar þú snýrð teikningunni með [`rankdir`](./direction): `n` er alltaf
efst. Ef ekkert slíkt tengi er til kemur viðvörun, og leggurinn fer að hnútnum.

Með [`splines=ortho`](./routing#splines) fara leggir ekki að tengjum og hliðum.

## headport og tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Það sama sem eigindir: `headport` er þar sem leggurinn endar, `tailport` þar sem hann byrjar.
Notaðu þær til að stilla hliðina fyrir marga leggi í einu.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Án hnútsins eru reitur og hlið `headport="x:e"`. Ef leggur hefur hvort tveggja hefur `headport`
forgang fram yfir hliðina á eftir nafninu.

## headclip og tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Með `false` er leggurinn ekki klipptur við jaðarinn, heldur heldur áfram að miðju hnútsins.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Það gerir ekkert við enda þar sem þú valdir hlið.
