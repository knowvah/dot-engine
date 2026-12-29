---
description: Povedzte, kam uzly idú, a len kreslite
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vlastné pozície

Niektoré uzly môžete upevniť a ostatné nechať umiestniť modul rozloženia. Alebo môžete
zadať všetky pozície a dot-engine už len kreslí.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Kde je stred uzla: `x,y`, pričom `y` rastie nahor. Jednotka závisí od modulu
rozloženia.

- V **neato** a **fdp** sú to palce. Uzol tam začína, ale pohne sa. S `!` na konci
  zostane.
- V **nop** sú to body a uzol sa nikdy nepohne.

Ostatné moduly ho ignorujú. Kresba sa posunie tak, aby začínala vľavo dole, takže záleží
len na vzdialenostiach.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Na hrane `pos` obsahuje body jej čiary. Číta to len `nop2`.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

To isté ako `!`, ale pre mnoho uzlov naraz.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Koľko vašich jednotiek tvorí palec. S `72` môžete písať body.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop a nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Dva názvy pre jeden modul. Nechá všetky uzly tam, kde sú, a nájde len čiary pre hrany.
Použite ho na graf, ktorý už má rozloženie, ako vo výstupe formátu
[`dot`](./formats#dot). Ak uzol nemá `pos`, je to chyba.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

To isté je v Graphvize `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Zachová aj čiary hrán a miesta popiskov, ak ich graf má. To isté ako `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Nechá čísla tak, ako sú, namiesto toho, aby kresbu posunul vľavo dole. V dot-engine to robí
len `nop`; neato to ignoruje, hoci v Graphvize nie. Uvidíte to v textových formátoch, kde
sú pozície.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Kde sú uzly predtým, než modul začne. Iný začiatok môže dať inú kresbu. Ak tá vaša
vyzerá zamotane, skúste niekoľko čísel.

- **Číslo** uzly rozhádže. To isté číslo dáva tú istú kresbu.
- **`regular`** ich položí na kruh.
- **`self`** spôsobí, že neato si nájde začiatok sám.
- **`random`**: v Graphvize zakaždým iná kresba. V dot-engine je to vždy tá istá.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Otočí kresbu tak, aby prvá hrana ležala vodorovne a prvý uzol bol vľavo. Číslo je namiesto
toho uhol, ktorý hrana dostane.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim a dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Koľko rozmerov má rozloženie. S `3` má modul viac miesta na rozmotanie grafu a výsledok
vidíte zhora. `dimen` je, koľko z nich sa zachová vo výstupe. Ak nastavíte len `dimen`,
platí pre oboje.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

Tretia súradnica, pre `dim=3`. Zapisuje sa do výstupu, ale kresba ju neukazuje.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/pos/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
