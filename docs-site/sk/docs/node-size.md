---
description: Zväčšite uzly, zmenšite ich alebo im dajte všetkým rovnakú veľkosť
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Veľkosť uzlov

Uzol je taký veľký, ako potrebuje jeho text, ale nie menší než `width` a `height`. Ak chcete,
aby mali všetky uzly rovnakú veľkosť, nastavte tieto hodnoty tak veľké, aby sa zmestil každý
text.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Veľkosti sú v **palcoch** a palec má 72 bodov. Platí to pre uzly; niektoré nastavenia klastrov
používajú body.

## width a height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Najmenšie rozmery, ktoré uzol zaberie. Aj tak sa zväčší, keď jeho text potrebuje viac. Ak chcete
malý uzol, zmenšite aj text alebo ho vynechajte pomocou `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Kruh, štvorec a ďalšie pravidelné tvary použijú pre oba rozmery väčšiu z týchto dvoch hodnôt.

Na klastri záleží na týchto atribútoch len vtedy, keď v ňom nič nie je, a to vo fdp. Tam sú
v bodoch.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

S `true` má uzol presne tú veľkosť, ktorú nastavíte, aj keď sa text nezmestí. Text potom
prečnieva a zobrazí sa varovanie.

S `fixedsize=shape` má presne túto veľkosť aj obrys, ale rozloženie
nechá pre text miesto. Použite ho pre malé
symboly s dlhými názvami. Varovanie sa nezobrazí.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Miesto medzi textom a obrysom. Jedno číslo platí pre všetky strany. Pri dvoch, ako v
`"0.5,0.1"`, je prvé pre ľavú a pravú stranu a druhé pre hornú a dolnú.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Menší okraj sa prejaví len vtedy, keď to `width` a `height` dovolia, a preto `c` nastavuje
`width=0`.

Inde znamená niečo iné a v iných jednotkách:

- **Na klastri:** miesto medzi jeho uzlami a jeho ohraničením, v bodoch. Používajú ho len dot
  a fdp a platí iba prvé číslo.
- **Na grafe:** prázdne miesto okolo kresby, v palcoch.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/fixedsize/), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
