---
description: Joonistage vasakult paremale
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Suund

dot joonistab ülalt alla. Pikkade nimede või ajas järgnevate sammude puhul on vasakult
paremale sageli parem.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Esimene täht on see, kust joonis algab, ja teine, kus see lõpeb: `T` on üla-, `B` alaosa,
`L` vasak ja `R` parem pool.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Mida teada:

- See kehtib kogu graafi kohta. Klastris ei tee see midagi.
- Kirjutage tähed suurelt. Iga muu väärtus loeb kui `TB`, ilma hoiatuseta.
- Väärtustega `LR` ja `RL` lähevad [kirje](./records) väljad ülalt alla, mitte vasakult
  paremale.
- Sõlme laius ja kõrgus jäävad samaks, samuti [küljed](./ports) `n`, `e`, `s` ja `w`.
- [`nodesep`](./spacing#nodesep) on alati sama astme sõlmede vaheline ruum ja
  [`ranksep`](./spacing#ranksep) astmete vaheline.
