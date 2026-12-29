---
description: Joonistage hulknurk, millel pole nime
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Oma hulknurgad

Kui ükski [nimega kujudest](./shapes) ei sobi, määrake `shape=polygon` ja öelge, mitu külge
soovite. Samuti saate selle kallutada, ühte otsa kitsendada või seda pöörata.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Neist sätetest kolm, `sides`, `skew` ja `distortion`, töötavad **ainult** määranguga
`shape=polygon`. Ülejäänud töötavad enamiku kujudega.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Külgede arv. Väärtusega `0`, `1` või `2` saate ellipsi.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Kallutab hulknurka: positiivse arvuga paremale, negatiivsega vasakule.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Teeb ühe otsa teisest laiemaks: positiivse arvuga ülemise, negatiivsega alumise.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Pöörab sõlme, kraadides, vastupäeva. Tekst jääb rõhtsaks. See ei tee midagi kujudel `star`,
`cylinder`, `plaintext` ja kirjetel ega ringil või ellipsil.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

**Graafil** teeb sama nimi midagi muud: `orientation=landscape` pöörab kogu joonist 90
kraadi. Seda teeb iga väärtus, mis algab tähega `l`.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Teeb kõik küljed ühepikkuseks. Sõlm läheb sama kõrgeks, kui see on lai.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Määranguga `regular=true` on ristkülik ruut ja ellips ring.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Kontuuride arv. `0` võtab kontuuri ära.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Klastril võib olla üks kontuur või mitte ühtegi; suurema arvu korral joonistatakse ikka üks.
Kirjetel on alati üks.

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/shapes.html),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
