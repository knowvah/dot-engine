---
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
description: Komdu teikningunni fyrir á tilteknu plássi
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Stærð teikningar

Teikningin er eins stór og uppsetningin þarf. Á vefsíðu er oft auðveldast að hafa það þannig og
stilla stærð SVG-myndarinnar í CSS: SVG má skala.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Mesta breidd og hæð, í tommum. Teikning sem er stærri er minnkuð í heild, með textanum sínum.
Ein tala gildir fyrir bæði.

Minni teikning helst eins og hún er, nema `!` sé í lokin. Þá vex hún þar til öðru hvoru markinu
er náð:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Hæðin deild með breiddinni. Tala færir hnútana í sundur þar til teikningin hefur þá lögun.
Hnútarnir sjálfir stækka ekki.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Einnig eru til nokkur orð, sem þurfa [`size`](#size):

- **`fill`** færir hnútana í sundur þar til teikningin hefur lögun `size`.
- **`expand`** gerir þetta aðeins ef teikningin er minni en `size`, og fyllir það. Í dot gerir
  dot-engine þetta ekki enn; Graphviz gerir það.
- **`compress`** og **`auto`** eru fyrir teikningar stærri en `size`, og breyta sjaldan neinu.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Sýnir aðeins hluta teikningarinnar. Gildið er `"width,height,zoom,centre"`. Breiddin og hæðin
eru niðurstöðunnar, í punktum. Miðjan er nafn hnúts í einföldum gæsalöppum, eða tvær tölur. Án
tveggja síðustu er enginn aðdráttur, og miðjan er miðja teikningarinnar.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi og resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Tvö nöfn á sama hlutnum: hve marga pixla tomma hefur. Með `144` er SVG-myndin tvöfalt stærri.
Ef þú stillir bæði gildir `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Rúnnar breidd og hæð allra hnúta upp í margfeldi af þessari tölu, í tommum. Hnútar með álíka
löng merki fá þá sömu stærð.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/ratio/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
