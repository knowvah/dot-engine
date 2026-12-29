---
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
description: Piirrä useita kaaria kahden solmun välille tai yhdistä ne
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rinnakkaiset ja yhteiset kaaret

Kirjoita kaari kahdesti, niin kaaria on kaksi. Jos haluat vain yhden, käytä avainsanaa
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Kaaren nimi. Jos kirjoitat kaaren uudelleen samalla `key`-arvolla, se on sama kaari, ja
muutat sitä. Ilman `key`-arvoa se olisi toinen kaari.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Sen täytyy olla itse kaarella; lauseessa `edge [key=x]` se ei tee mitään. `strict`-graafissa se
ei voi tehdä toista kaarta.

## Useita viivoja yhdelle kaarelle {#parallel}

<KeywordFacts ids="color:parallel" />

Väriluettelo, jossa värien välissä on `:`, piirtää yhden viivan kutakin väriä kohti,
vierekkäin. Nuolella on ensimmäinen väri.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` jättää raon, mikä antaa kaksoisviivan.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Yhdistää kaaret, jotka kulkevat jonkin matkaa samaan suuntaan. dotissa ne jakavat sen osan.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Kaikissa moottoreissa kahdesta samojen solmujen välisestä kaaresta tulee yksi, ja se säilyttää
ensimmäisen värin. dotissa `a -> b` ja `b -> a` muuttuvat yhdeksi viivaksi, jossa on kaksi
nuolta. Siinä kaaret, joilla on eri nimiöt, pysyvät erillään.

## samehead ja sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Kaaret, joilla on sama `samehead`, kohtaavat yhdessä pisteessä siellä, missä ne päättyvät, ja
ne, joilla on sama `sametail`, alkavat yhdestä pisteestä. Arvo on mikä tahansa haluamasi sana.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Se korvaa [portin](./ports) siinä päässä.
