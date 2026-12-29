---
description: Nakreslite mnohouholník, ktorý nemá názov
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vlastné mnohouholníky

Ak vám nevyhovuje žiadny z [pomenovaných tvarov](./shapes), nastavte `shape=polygon` a uveďte,
koľko strán chcete. Môžete ho tiež nakloniť, zúžiť na jednom konci alebo otočiť.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Tri z týchto nastavení, `sides`, `skew` a `distortion`, fungujú **len** so
`shape=polygon`. Ostatné fungujú s väčšinou tvarov.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Počet strán. S hodnotou `0`, `1` alebo `2` dostanete elipsu.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Nakloní mnohouholník: pri kladnom čísle doprava, pri zápornom doľava.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Urobí jeden koniec širší než druhý: pri kladnom čísle horný, pri zápornom dolný.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Otočí uzol o daný počet stupňov proti smeru hodinových ručičiek. Text zostáva vodorovný. Nerobí
nič pri `star`, `cylinder`, `plaintext` a záznamoch, ani pri kruhu či elipse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

Na **grafe** robí rovnaký názov niečo iné: `orientation=landscape` otočí celú kresbu
o 90 stupňov. Urobí to každá hodnota, ktorá sa začína na `l`.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Urobí všetky strany rovnako dlhé. Uzol je potom taký vysoký, aký je široký.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

S `regular=true` je obdĺžnik štvorcom a elipsa kruhom.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Počet obrysov. `0` obrys odstráni.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Klaster môže mať jeden obrys alebo žiadny; väčšie číslo aj tak nakreslí jeden. Záznamy majú vždy
jeden.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/shapes.html), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
