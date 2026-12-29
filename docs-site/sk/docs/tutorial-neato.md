---
description: Kreslite siete a krok za krokom opravte dĺžky a prekrytia
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Návod: kreslenie sietí

Počítače v sieti alebo ľudia, ktorí sa navzájom poznajú, nemajú vrch ani spodok.
Na takéto grafy slúži neato. Tento návod ukazuje, ako ho používať a ako mu pomôcť,
keď kresba ešte nie je dobrá. Ak je pre vás DOT nový, začnite
[svojimi prvými kresbami](./tutorial-dot).

## Graf bez šípok

Namiesto `digraph` napíšte `graph` a namiesto `->` píšte `--`. `layout=neato` vyberá
modul rozloženia.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Popisky, tvary, farby a písma fungujú rovnako ako v dot. Nie sú tu žiadne úrovne, takže
`rankdir` a `rank` nerobia nič.

Môžete tiež `layout` vynechať a modul rozloženia vybrať tam, kde graf kreslíte, ako to
robia ukážky nižšie. Ako na to, hovorí [Výber modulu rozloženia](./engines).

## Pružiny

neato si predstavuje pružinu medzi každými dvoma uzlami. Čím viac hrán treba na cestu
z jedného do druhého, tým je pružina dlhšia. Potom posúva uzly, kým pružiny nie sú čo
najuvoľnenejšie. Uzly, ktoré sú blízko v grafe, sú teda blízko aj v kresbe, a hrany majú
približne rovnakú dĺžku.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Dlhšie a kratšie hrany

`len` je dĺžka, ktorú má hrana mať, v palcoch. Bez neho je to `1`. Tu je jedna hrana
dvakrát taká dlhá ako ostatné:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato sa priblíži, ako len vie, ale ťahajú aj ostatné pružiny.

Hrana so `style=invis` sa nekreslí, ale jej pružina tam je. Použite ju, ak chcete dva
uzly držať pri sebe alebo od seba. Atribút `weight` hrany tu nerobí nič, ak nenastavíte
aj `mode=KK`. Pozrite [Dĺžka a váha hrán](./edge-length).

## Iný začiatok

neato začína z miest, ktoré vyzerajú náhodne, ale zakaždým sú rovnaké. Ten istý text
teda dáva tú istú kresbu. Ak sa hrany krížia, hoci nemusia, skúste iný začiatok: číslo
alebo `self`, ktoré najprv vytvorí rýchle rozloženie. Keď tu odstránite `start=self`,
dve hrany sa skrížia:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Je bežné vyskúšať niekoľko čísel a nechať si najlepšiu kresbu.
[Viac o `start`](./positions#start).

## Pevné miesta

`pos` hovorí, kde uzol je, v palcoch, najprv doprava a potom nahor. S `!` na konci
uzol zostane na svojom mieste. neato nájde miesta pre ostatné.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Použite to na mapu alebo na to, aby dôležité uzly zostali tam, kde ich čitateľ čaká.
Viac nájdete na stránke [Vlastné pozície](./positions).

## Uzly na sebe

neato sa pozerá na stred každého uzla, nie na jeho veľkosť. Veľké popisky sa potom môžu
navzájom prekrývať. `overlap=false` uzly dodatočne odsunie od seba a `sep` hovorí, koľko
miesta okolo nich nechať.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

Ostatné spôsoby uvádza stránka [Odstránenie prekrytí](./overlap).

## Hrany okolo uzlov

Hrany sú rovné čiary, aj tam, kde im uzol stojí v ceste. So `splines=true` ho obchádzajú.
Na to treba uzly, ktoré sa neprekrývajú: ak sa prekrývajú, nastavte aj
`overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

Ostatné druhy čiar ukazuje stránka [Vedenie hrán](./routing).

## Všetko dokopy

Táto kresba ukazuje, čo má škola vo svojej databáze: obdĺžniky sú veci, elipsy sú to,
čo sa o nich vie, a kosoštvorce hovoria, ako spolu súvisia.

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

## Kam ďalej

- **Viac než niekoľko stoviek uzlov?** [sfdp](./sfdp) je určený pre veľké grafy.
- **Prstenec alebo prstence okolo stredu?** Pozrite [circo a twopi](./circo-twopi).
- **Jemnejšie riadenie:** stránka [neato](./neato) má nastavenia toho, ako hľadá a kedy
  prestane.
- **Na vlastnom webe:** [Výber pluginu](./plugins).

Metóda je opísaná v
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Tento návod vychádza z
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) od Stephena C.
Northa, súčasti dokumentácie Graphvizu, dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
