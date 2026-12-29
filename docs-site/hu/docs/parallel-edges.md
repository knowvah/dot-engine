---
description: Rajzoljon több élt két csúcs között, vagy vonja össze őket
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Párhuzamos és közös élek

Írjon le egy élt kétszer, és két él lesz. Ha csak egyet szeretne, használja a
[`strict`](./graphs#syntax-strict) kulcsszót.

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Egy él neve. Ha egy élt ugyanazzal a `key` értékkel újra leír, az ugyanaz az él, és
módosítja. `key` nélkül egy második él lenne.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Magán az élen kell lennie; az `edge [key=x]` utasításban nem csinál semmit. `strict` gráfban
nem tud második élt létrehozni.

## Több vonal egy élhez {#parallel}

<KeywordFacts ids="color:parallel" />

Színek listája, köztük `:` jellel, mindegyikhez egy vonalat rajzol, egymás mellett. A nyíl az
első színt kapja.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

Az `invis` rést hagy, ami dupla vonalat ad.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Összevonja azokat az éleket, amelyek egy darabig ugyanarra haladnak. A dot motorban ezen a
szakaszon osztoznak.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Minden motorban az ugyanazon csúcsok közötti két él eggyé válik, és az első színét tartja meg.
A dot motorban az `a -> b` és a `b -> a` egy vonal lesz két nyíllal. Ott a különböző címkéjű
élek külön maradnak.

## samehead és sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Az azonos `samehead` értékű élek egy pontban találkoznak ott, ahol végződnek, az azonos
`sametail` értékűek pedig egy pontból indulnak. Az érték bármilyen tetszőleges szó lehet.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Azon a végen egy [port](./ports) helyét veszi át.
