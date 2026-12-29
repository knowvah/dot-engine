---
description: Joonistage kahe sõlme vahele mitu serva või ühendage need
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Paralleelsed ja ühised servad

Kirjutage serv kaks korda ja servi on kaks. Et oleks ainult üks, kasutage
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Serva nimi. Kui kirjutate serva uuesti sama `key` väärtusega, on see sama serv ja te muudate
seda. Ilma `key` väärtuseta oleks see teine serv.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

See peab olema serval endal; lauses `edge [key=x]` ei tee see midagi. `strict` graafis ei saa
see teha teist serva.

## Mitu joont ühe serva jaoks {#parallel}

<KeywordFacts ids="color:parallel" />

Värvide loend, mille vahel on `:`, joonistab iga värvi jaoks ühe joone, kõrvuti. Noolel on
esimene värv.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` jätab tühimiku, mis annab topeltjoone.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Ühendab servad, mis mõnda aega sama teed lähevad. dot-is jagavad nad seda osa.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Kõigis mootorites saab kahest samade sõlmede vahelisest servast üks ja see säilitab esimese
värvi. dot-is saavad `a -> b` ja `b -> a` üheks kahe noolega jooneks. Seal jäävad eri
siltidega servad lahku.

## samehead ja sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Sama `samehead` väärtusega servad kohtuvad ühes punktis seal, kus nad lõpevad, ja sama
`sametail` väärtusega servad algavad ühest punktist. Väärtus on mis tahes sõna, mis teile
meeldib.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

See asendab selles otsas [pordi](./ports).
