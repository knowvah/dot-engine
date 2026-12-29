---
description: Hindra noder från att täcka varandra
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ta bort överlappningar

neato, circo och twopi bryr sig inte om ifall noder täcker varandra. Stora etiketter är den
vanliga orsaken. `overlap=false` flyttar isär noderna.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** lämnar noderna där de är.
- **`false`** eller **`prism`** flyttar isär dem och behåller ritningens form. Det bästa valet
  för de flesta grafer.
- **`scale`** gör alla avstånd större tills ingenting överlappar. **`scalexy`** gör det för
  bredd och höjd var för sig.
- **`compress`** gör ritningen så liten den kan bli utan överlappningar.
- **`vpsc`** och **`ortho`** flyttar noder så lite som behövs, i sidled eller uppåt och nedåt.
- **`voronoi`** ger varje nod ett eget område. Snabbt, men formen går förlorad.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot har inget behov av det och ignorerar det. Ett okänt ord ger en varning och räknas som
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Hur mycket plats som ska lämnas runt varje nod när överlappningarna tas bort. Skriv ett `+`
och ett antal punkter. Två tal, som i `"+20,5"`, gäller för sidorna och för ovanför och under.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Utan `+` säger talet med hur mycket noderna görs större: `0.5` lägger till halva deras
storlek. Med `overlap=false` gör ett tal utan `+` ingenting.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Platsen mellan en nod och de kanter som går runt den, skrivet som `sep`. Håll det mindre än
`sep`, annars hittar kanterna ingen väg igenom. Det kräver [`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Multiplicerar avstånden, innan överlappningar tas bort. Noderna behåller sin storlek. Två tal,
som i `"2,1"`, gäller för bredd och höjd.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

För `prism`, som först skalar ritningen och sedan tar bort överlappningarna. Ett tal över
noll är själva skalan. Ett under noll multipliceras med en nods genomsnittliga storlek. Med
`0` skalas ingenting, vilket ger ett tätare resultat.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Efter `prism` görs ritningen så liten den kan bli. `false` utelämnar det.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

För `voronoi`: hur mycket området runt ritningen växer i varje steg. `0.05` är fem procent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/overlap/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
