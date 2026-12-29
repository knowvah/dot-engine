---
description: Tartsa a csúcsokat abban a sorrendben, ahogy megírta őket
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Sorrend egy rangon belül

A dot azt a sorrendet keresi, amelyben a legkevesebb él kereszteződik. Ha több ilyen van, az
számít, milyen sorrendben írta a csúcsokat. Ezért először nevezze meg őket, a kívánt
sorrendben:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Talán olvasta, hogy az egy rang csúcsai közötti láthatatlan élek sorba rendezik őket. Nem
fordítanak meg olyan sorrendet, amelyet a dot már megtalált. Ez a 16.1.1-es verzió óta a
Graphvizben is így van; korábban működött.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Az `out` értékkel a csúcsból kiinduló éleknek balról jobbra abban a sorrendben kell haladniuk,
ahogy megírta őket. Az `in` értékkel ugyanez a beérkező élekre vonatkozik.

Gyakran nem működik: nem tud megfordítani olyan sorrendet, amelyet a dot már megtalált, a
16.1.1-es verzió óta a Graphvizben sem. Ehelyett nevezze meg a csúcsokat a kívánt
sorrendben, ahogy fent.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

A gráfon minden csúcsra érvényes. Csúcson arra az egyre. Több élkereszteződést okozhat.

## group {#group}

<KeywordFacts ids="attribute:group" />

Az azonos csoportba tartozó csúcsok közötti élek egyenesek maradnak, és a többi elem kitér az
útjukból. Az érték bármilyen tetszőleges szó lehet.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Ha csoport nélkül szeretne egyenesebb élt, használja a [`weight`](./edge-length#weight)
attribútumot.

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attrs/ordering/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
