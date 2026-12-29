---
description: Narysuj plik, bazę danych lub komponent
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symbole: pliki, bazy danych, komponenty

Niektóre kształty oznaczają konkretną rzecz, co pomaga w rysunkach dotyczących
oprogramowania.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

To węzły jak każde inne: przyjmują kolor i można nadać im
[rozmiar](./node-size).

## Kartki i foldery {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Arkusz z zagiętym rogiem, strona z zakładką po lewej i folder z zakładką po prawej.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Dane i programy {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Walec to zwykle znak bazy danych. Komponent pochodzi z UML. `box3d` to pudełko z głębią.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Walec ma tu zawsze jeden obrys. W Graphvizie `peripheries=2` daje mu drugi.
