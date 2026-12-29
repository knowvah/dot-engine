---
description: Ukončite hranu na ohraničení klastra
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hrany ku klastrom

Hrana vždy spája dva uzly. Ak má vyzerať, že spája dva klastre, veďte ju medzi uzlom
v každom z nich a nechajte dot, aby ju na ohraničeniach orezal.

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

Treba na to tri veci:

1. `compound=true` na grafe.
2. Hranu medzi dvoma skutočnými uzlami, po jednom v každom klastri.
3. `lhead`, `ltail` alebo oboje na tejto hrane, s **názvom** klastra. Názov je tu
   `cluster_bank`; `Banka` je len jeho popisok.

Robí to len modul rozloženia dot. Ostatné nakreslia hranu až po uzol.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Zapína orezávanie pre celý graf. Bez neho `lhead` a `ltail` nerobia nič a nezobrazí sa
žiadne varovanie. Odstráňte z tejto ukážky prvý riadok a uvidíte, že hrana pokračuje
až do `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Klaster, v ktorom hrana končí. Hrot šípky sa presunie na jeho ohraničenie. Uzol na
hlave hrany musí byť v tomto klastri a uzol na chvoste v ňom byť nesmie.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Ak je názov nesprávny alebo uzol v klastri nie je, dot nakreslí hranu až po uzol a
vypíše varovanie.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Klaster, v ktorom hrana začína. Uzol na chvoste hrany musí byť v tomto klastri a uzol
na hlave v ňom byť nesmie.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

V neorientovanom grafe je chvostom uzol, ktorý napíšete ako prvý: v `a -- b` je to
`a`.

## Uzol vyberajte starostlivo

Hrana sa najprv rozloží medzi dvoma uzlami a až potom sa oreže. Uzol, ktorý vyberiete,
teda rozhoduje o tom, kde sa hrana stretne s ohraničením. V širokom klastri vezmite uzol
uprostred. Tu obe hrany končia v tom istom klastri, ale na rôznych miestach.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/compound/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
