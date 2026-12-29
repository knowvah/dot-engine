---
description: Mehrere Kanten zwischen zwei Knoten zeichnen oder sie zusammenführen
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Parallele und gemeinsame Kanten

Schreiben Sie eine Kante zweimal, und es gibt zwei Kanten. Um nur eine zu haben, benutzen Sie
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Der Name einer Kante. Wenn Sie eine Kante noch einmal mit demselben `key` schreiben, ist es
dieselbe Kante, und Sie ändern sie. Ohne `key` wäre es eine zweite.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Er muss an der Kante selbst stehen; in `edge [key=x]` bewirkt er nichts. In einem
`strict`-Graphen kann er keine zweite Kante erzeugen.

## Mehrere Linien für eine Kante {#parallel}

<KeywordFacts ids="color:parallel" />

Eine Liste von Farben, mit `:` dazwischen, zeichnet für jede eine Linie, nebeneinander. Der Pfeil
hat die erste Farbe.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` lässt eine Lücke, was eine Doppellinie ergibt.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Führt Kanten zusammen, die eine Weile denselben Weg nehmen. In dot teilen sie sich dieses Stück.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

In allen Engines werden zwei Kanten zwischen denselben Knoten zu einer, und sie behält die Farbe
der ersten. In dot werden `a -> b` und `b -> a` zu einer Linie mit zwei Pfeilen. Dort bleiben
Kanten mit unterschiedlichen Labels getrennt.

## samehead und sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Kanten mit demselben `samehead` treffen sich dort, wo sie enden, in einem Punkt, und die mit
demselben `sametail` beginnen in einem Punkt. Der Wert ist ein beliebiges Wort.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Er tritt an diesem Ende an die Stelle eines [Ports](./ports).
