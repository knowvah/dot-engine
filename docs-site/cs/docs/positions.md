---
description: Určete, kde budou uzly, a jen kreslete
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vlastní pozice

Můžete některé uzly pevně umístit a ostatní nechat umístit modul. Nebo můžete zadat všechny
pozice a dot-engine jen kreslí.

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

Kde je střed uzlu: `x,y`, přičemž `y` roste nahoru. Jednotka závisí na modulu.

- V **neato** a **fdp** jsou to palce. Uzel tam začíná, ale pohybuje se. S `!` na konci
  zůstane.
- V **nop** jsou to body a uzel se nikdy nepohne.

Ostatní moduly ho ignorují. Kresba se posune tak, aby začínala vlevo dole, takže záleží jen na
vzdálenostech.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Na hraně obsahuje `pos` body její čáry. Ty čte jen `nop2`.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Totéž co `!`, ale pro mnoho uzlů najednou.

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

Kolik vašich jednotek tvoří palec. S `72` můžete psát body.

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

Dva názvy pro jeden modul. Ponechá všechny uzly tam, kde jsou, a jen najde čáry pro hrany.
Použijte ho pro graf, který už rozvržení má, jako je výstup formátu
[`dot`](./formats#dot). Pokud uzel nemá `pos`, je to chyba.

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

Totéž je v Graphvizu `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Navíc ponechá čáry hran a místa popisků, pokud je graf má. Totéž co `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Ponechá čísla tak, jak jsou, místo aby kresbu posunul vlevo dolů. V dot-engine to dělá jen
`nop`; neato ho ignoruje, ale v Graphvizu ne. Uvidíte to v textových formátech, kde jsou pozice.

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

Kde jsou uzly, než modul začne. Jiný začátek může dát jinou kresbu. Pokud ta vaše vypadá
zamotaně, zkuste několik čísel.

- **Číslo** uzly rozhází. Stejné číslo dává stejnou kresbu.
- **`regular`** je umístí na kruh.
- **`self`** způsobí, že si neato začátek najde vlastním výpočtem.
- **`random`**: v Graphvizu pokaždé jiná kresba. V dot-engine je to vždy tatáž.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Otočí kresbu tak, aby první hrana ležela vodorovně a první uzel byl vlevo. Číslo je úhel, který
hrana dostane místo toho.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim a dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Kolik rozměrů má rozvržení. S `3` má modul víc místa na rozmotání grafu a výsledek vidíte
shora. `dimen` udává, kolik z nich se ponechá pro výstup. Nastavíte-li jen `dimen`, platí pro
obojí.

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

Třetí souřadnice pro `dim=3`. Zapisuje se do výstupu, ale kresba ji neukazuje.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/pos/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
