---
description: Meerdere kanten tussen twee knopen tekenen, of ze samenvoegen
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Parallelle en gedeelde kanten

Schrijf een kant twee keer, en er zijn twee kanten. Gebruik
[`strict`](./graphs#syntax-strict) om er maar één te hebben.

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

De naam van een kant. Als u een kant opnieuw schrijft met dezelfde `key`, is het dezelfde
kant, en wijzigt u hem. Zonder een `key` zou het een tweede zijn.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Het moet op de kant zelf staan; in `edge [key=x]` doet het niets. In een `strict`-graaf kan
het geen tweede kant maken.

## Meerdere lijnen voor één kant {#parallel}

<KeywordFacts ids="color:parallel" />

Een lijst van kleuren, met `:` ertussen, tekent voor elk een lijn, naast elkaar. De pijl
heeft de eerste kleur.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` laat een opening, wat een dubbele lijn geeft.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Voegt kanten samen die een eind dezelfde kant op gaan. In dot delen ze dat stuk.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

In alle lay-out-engines worden twee kanten tussen dezelfde knopen er één, en die behoudt de
kleur van de eerste. In dot worden `a -> b` en `b -> a` één lijn met twee pijlen. Daar
blijven kanten met verschillende labels apart.

## samehead en sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Kanten met dezelfde `samehead` komen op één punt samen waar ze eindigen, en die met dezelfde
`sametail` beginnen op één punt. De waarde is elk woord dat u wilt.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Het komt in de plaats van een [poort](./ports) aan dat uiteinde.
