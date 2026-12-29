---
description: Nakreslite viac hrán medzi dvoma uzlami alebo ich zlúčte
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rovnobežné a spoločné hrany

Napíšte hranu dvakrát a budú dve hrany. Ak chcete len jednu, použite
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Názov hrany. Ak hranu napíšete znova s tým istým `key`, je to tá istá hrana a meníte ju.
Bez `key` by to bola druhá.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Musí byť na samotnej hrane; v `edge [key=x]` nerobí nič. V grafe `strict` nedokáže
vytvoriť druhú hranu.

## Viac čiar pre jednu hranu {#parallel}

<KeywordFacts ids="color:parallel" />

Zoznam farieb s `:` medzi nimi nakreslí pre každú jednu čiaru, vedľa seba. Šípka má prvú
farbu.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` nechá medzeru, čím vznikne dvojitá čiara.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Zlučuje hrany, ktoré nejaký čas idú rovnakou cestou. V dot majú túto časť spoločnú.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Vo všetkých moduloch sa dve hrany medzi tými istými uzlami stanú jednou a tá si ponechá
farbu prvej. V dot sa z `a -> b` a `b -> a` stane jedna čiara s dvoma šípkami. Hrany
s rôznymi popiskami tam zostávajú oddelené.

## samehead a sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Hrany s rovnakým `samehead` sa stretnú v jednom bode tam, kde končia, a hrany s rovnakým
`sametail` začínajú v jednom bode. Hodnotou je ľubovoľné slovo.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Na tomto konci nahrádza [port](./ports).
