---
description: Tegn en polygon, der ikke har noget navn
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dine egne polygoner

Kan ingen af de [navngivne former](./shapes) bruges, så angiv `shape=polygon`, og sig, hvor
mange sider du vil have. Du kan også få den til at hælde, gøre den ene ende smallere eller
dreje den.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Tre af disse indstillinger, `sides`, `skew` og `distortion`, virker **kun** med
`shape=polygon`. De andre virker med de fleste former.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Antallet af sider. Med `0`, `1` eller `2` får du en ellipse.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Får polygonen til at hælde: mod højre med et positivt tal, mod venstre med et negativt.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Gør den ene ende bredere end den anden: toppen med et positivt tal, bunden med et negativt.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Drejer en knude, i grader, mod uret. Teksten forbliver vandret. Den gør ingenting for
`star`, `cylinder`, `plaintext` og records, og heller ikke for en cirkel eller en ellipse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

På **grafen** gør det samme navn noget andet: `orientation=landscape` drejer hele tegningen
90 grader. Enhver værdi, der begynder med et `l`, gør det.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Gør alle sider lige lange. Knuden bliver lige så høj, som den er bred.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Med `regular=true` er et rektangel et kvadrat og en ellipse en cirkel.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Antallet af omrids. `0` fjerner omridset.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

En cluster kan have ét omrids eller ingen; et større tal tegner stadig ét. Records har
altid ét.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
