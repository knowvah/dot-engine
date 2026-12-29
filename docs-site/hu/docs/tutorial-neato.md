---
description: Hálózatok rajzolása, hosszak és átfedések javítása lépésről lépésre
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Útmutató: hálózatok rajzolása

Egy hálózat számítógépeinek, vagy egymást ismerő embereknek nincs tetejük és aljuk. Az ilyen
gráfokra való a neato. Ez az útmutató megmutatja, hogyan használja, és hogyan segítsen neki,
ha egy rajz még nem jó. Ha a DOT új Önnek, kezdje
[az első rajzaival](./tutorial-dot).

## Gráf nyilak nélkül

`digraph` helyett írjon `graph` kulcsszót, `->` helyett pedig `--` jelet. A `layout=neato`
választja ki a motort.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

A címkék, alakzatok, színek és betűtípusok ugyanúgy működnek, mint a dot motorban. Szintek
nincsenek, ezért a `rankdir` és a `rank` nem csinál semmit.

A `layout` attribútumot el is hagyhatja, és ott választhatja ki a motort, ahol a gráfot
rajzolja, ahogy az alábbi példák teszik. Hogy hogyan, azt az
[Elrendezésmotor választása](./engines) oldal mondja el.

## Rugók

A neato minden két csúcs közé egy rugót képzel. Minél több élen át lehet eljutni az egyiktől a
másikig, annál hosszabb a rugó. Ezután addig mozgatja a csúcsokat, amíg a rugók a lehető
leglazábbak nem lesznek. Így a gráfban egymáshoz közeli csúcsok a rajzon is közel vannak, és
az élek körülbelül egyforma hosszúak.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Hosszabb és rövidebb élek

A `len` az a hossz, amilyennek egy élnek lennie kell, hüvelykben. Nélküle ez `1`. Itt az
egyik él kétszer olyan hosszú, mint a többi:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

A neato olyan közel jut, amennyire tud, de a többi rugó is húz.

A `style=invis` értékű él nem rajzolódik ki, de a rugója ott van. Használja arra, hogy két
csúcsot együtt tartson, vagy távol egymástól. Egy él `weight` attribútuma itt nem csinál
semmit, hacsak a `mode=KK` értéket is be nem állítja. Lásd:
[Élek hossza és súlya](./edge-length).

## Másik kezdés

A neato olyan helyekről indul, amelyek véletlennek látszanak, de minden alkalommal ugyanazok.
Így ugyanaz a szöveg ugyanazt a rajzot adja. Ha olyan élek kereszteződnek, amelyeknek nem
kellene, próbáljon másik kezdést: egy számot vagy a `self` értéket, amely előbb gyors
elrendezést készít. Vegye ki itt a `start=self` sort, és két él kereszteződik:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Szokás néhány számot kipróbálni, és a legjobb rajzot megtartani.
[Bővebben a `start` attribútumról](./positions#start).

## Rögzített helyek

A `pos` megmondja, hol van egy csúcs, hüvelykben, először jobbra, aztán felfelé. Ha a végén
`!` áll, a csúcs ott marad. A többinek a neato keres helyet.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Használja térképhez, vagy arra, hogy a fontos csúcsok ott maradjanak, ahol az olvasók várják
őket. Bővebben: [Saját pozíciók](./positions).

## Egymáson fekvő csúcsok

A neato minden csúcsnak a közepét nézi, nem a méretét. A nagy címkék ezért eltakarhatják
egymást. Az `overlap=false` utólag széttolja a csúcsokat, a `sep` pedig megmondja, mennyi
helyet hagyjon körülöttük.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

A többi módszert az [Átfedések megszüntetése](./overlap) oldal sorolja fel.

## Élek a csúcsok körül

Az élek egyenes vonalak, ott is, ahol egy csúcs útban van. A `splines=true` hatására
megkerülik. Ehhez olyan csúcsok kellenek, amelyek nem fedik át egymást: ha átfedik, állítsa
be az `overlap=false` értéket is.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

A többi vonalfajtát az [Élvezetés](./routing) oldal mutatja be.

## Mindez együtt

Ez a rajz azt mutatja, mit tart nyilván egy iskola az adatbázisában: a téglalapok dolgok, az
ellipszisek azt jelzik, amit tudni lehet róluk, a rombuszok pedig azt, hogyan tartoznak
össze.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Hogyan tovább

- **Néhány száznál több csúcs?** Az [sfdp](./sfdp) nagy gráfokhoz készült.
- **Egy gyűrű, vagy gyűrűk egy középpont körül?** Lásd: [circo és twopi](./circo-twopi).
- **Finomabb vezérlés:** a [neato](./neato) oldalon találja azokat a beállításokat, amelyek
  megadják, hogyan keres, és mikor áll meg.
- **A saját webhelyén:** [Bővítmény választása](./plugins).

A módszer leírása:
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Ez az útmutató Stephen C. North
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) című írásán alapul,
amely a Graphviz-dokumentáció része, és amelynek licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
