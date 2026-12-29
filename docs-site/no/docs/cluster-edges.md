---
description: La en kant ende ved rammen til en klynge
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kanter til klynger

En kant forbinder alltid to noder. For at det skal se ut som den forbinder to klynger, tegn den
mellom en node i hver, og la dot kutte den ved rammene.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Det krever tre ting:

1. `compound=true` på grafen.
2. En kant mellom to virkelige noder, én i hver klynge.
3. `lhead`, `ltail` eller begge på den kanten, med **navnet** på klyngen. Navnet er
   `cluster_bank` her; `Bank` er bare etiketten.

Bare motoren dot gjør dette. De andre tegner kanten fram til noden.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Slår på kutting for hele grafen. Uten den gjør `lhead` og `ltail` ingenting, og det kommer
ingen advarsel. Fjern den første linjen i dette eksemplet for å se kanten gå videre til `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Klyngen der kanten ender. Pilspissen flyttes til rammen. Noden ved hodet av kanten må være i
den klyngen, og noden ved halen må ikke være det.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Hvis navnet er feil, eller noden ikke er i klyngen, tegner dot kanten fram til noden og skriver
en advarsel.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Klyngen der kanten starter. Noden ved halen av kanten må være i den klyngen, og noden ved hodet
må ikke være det.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

I en urettet graf er halen noden du skriver først: i `a -- b` er det `a`.

## Velg noden med omhu

Layouten til kanten beregnes mellom de to nodene først, og den kuttes etterpå. Så noden du
velger, avgjør hvor kanten møter rammen. I en bred klynge, ta en i midten. Her ender begge
kantene ved samme klynge, men på forskjellige steder.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/compound/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
