---
description: Kreslete sítě a upravujte délky a překryvy krok za krokem
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Návod: kreslení sítí

Počítače v síti nebo lidé, kteří se navzájem znají, nemají nahoře ani dole. Pro takové grafy
je tu neato. Tento návod ukazuje, jak ho používat a jak mu pomoci, když kresba ještě není
dobrá. Pokud je pro vás DOT nový, začněte stránkou [vaše první kresby](./tutorial-dot).

## Graf bez šipek

Místo `digraph` napište `graph` a místo `->` napište `--`. `layout=neato` vybírá modul
rozvržení.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Popisky, tvary, barvy a písma fungují stejně jako v dot. Nejsou tu žádné úrovně, takže
`rankdir` a `rank` nedělají nic.

Můžete také `layout` vynechat a modul rozvržení vybrat tam, kde graf kreslíte, jako to dělají
ukázky níže. Jak na to, popisuje [Výběr modulu rozvržení](./engines).

## Pružiny

neato si mezi každými dvěma uzly představuje pružinu. Čím víc hran je potřeba k cestě od
jednoho k druhému, tím je pružina delší. Potom posouvá uzly, dokud nejsou pružiny co nejvíc
uvolněné. Uzly, které jsou si blízko v grafu, jsou tedy blízko i v kresbě a hrany mají
přibližně stejnou délku.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Delší a kratší hrany

`len` je délka, kterou má hrana mít, v palcích. Bez něj je to `1`. Zde je jedna hrana dvakrát
delší než ostatní:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato se k ní přiblíží, jak jen může, ale táhnou i ostatní pružiny.

Hrana se `style=invis` se nekreslí, ale její pružina tam je. Použijte ji, chcete-li dva uzly
držet u sebe, nebo od sebe. Atribut `weight` hrany tu nedělá nic, pokud zároveň nenastavíte
`mode=KK`. Viz [Délka a váha hran](./edge-length).

## Jiný začátek

neato začíná z míst, která vypadají náhodně, ale pokaždé jsou stejná. Stejný text tak dává
stejnou kresbu. Pokud se kříží hrany, které se křížit nemusejí, zkuste jiný začátek: číslo,
nebo `self`, které nejprve vypočítá rychlé rozvržení. Odeberte zde `start=self` a dvě hrany se
zkříží:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Je běžné vyzkoušet několik čísel a ponechat si nejlepší kresbu.
[Více o `start`](./positions#start).

## Pevná místa

`pos` říká, kde uzel je, v palcích, nejprve doprava a potom nahoru. S `!` na konci tam uzel
zůstane. Místa pro ostatní najde neato.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Použijte to pro mapu, nebo chcete-li mít důležité uzly tam, kde je čtenáři očekávají. Více
obsahuje stránka [Vlastní pozice](./positions).

## Uzly na sobě

neato se dívá na střed každého uzlu, ne na jeho velikost. Velké popisky se pak mohou navzájem
zakrývat. `overlap=false` uzly potom odsune od sebe a `sep` říká, kolik místa kolem nich
ponechat.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

Další způsoby uvádí stránka [Odstranění překryvů](./overlap).

## Hrany kolem uzlů

Hrany jsou rovné čáry, i tam, kde jim uzel stojí v cestě. Se `splines=true` ho obcházejí. To
vyžaduje uzly, které se nepřekrývají: pokud se překrývají, nastavte také `overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

Jiné druhy čar ukazuje stránka [Vedení hran](./routing).

## Všechno dohromady

Tato kresba ukazuje, co má škola ve své databázi: obdélníky jsou věci, elipsy to, co se o nich
ví, a kosočtverce říkají, jak k sobě patří.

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

## Kam dál

- **Víc než několik set uzlů?** Pro velké grafy je určen [sfdp](./sfdp).
- **Prstenec, nebo prstence kolem středu?** Viz [circo a twopi](./circo-twopi).
- **Jemnější řízení:** [neato](./neato) má nastavení toho, jak hledá a kdy přestane.
- **Na vlastním webu:** [Výběr pluginu](./plugins).

Metoda je popsána v článku
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Tento návod je upraven z
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) od autora Stephen C.
North, součásti dokumentace Graphvizu, dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
