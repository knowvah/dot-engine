---
description: Häälestage võrgu joonist
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: vedrud

neato kohtleb iga sõlmepaari nii, nagu oleks nende vahel vedru. Mida rohkem servi on kahe
sõlme vahel, seda pikem on nende vedru. Seejärel otsib ta joonist, milles vedrud on kõige
vähem pinges.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Sõlmed võivad olla üksteise peal. Selle vältimiseks määrake
[`overlap=false`](./overlap). Kui pikk serv peaks olema, määratakse atribuudiga
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Kuidas ta parimat joonist otsib.

- **`major`** on tavaline viis.
- **`KK`** on vanem ja aeglasem viis. `Damping` toimib ainult siin.
- **`sgd`** on uuem viis.
- **`hier`** suunab servad enam-vähem alla, nagu teeb dot.
- **`ipsep`** on atribuudi [`diredgeconstraints`](#diredgeconstraints) jaoks ja suudab ka
  sõlmi lahus hoida, väärtusega `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Tundmatu väärtus annab hoiatuse ja loeb kui `major`. Suurtähed loevad: see on `KK`, mitte
`kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Kuidas ta leiab kahe sõlme vahelise kauguse.

- **`shortpath`**: mööda lühimat teed üle servade.
- **`circuit`**: mitu teed kahe sõlme vahel toovad need teineteisele lähemale, nagu
  elektritakistuse puhul.
- **`subset`**: servad on pikemad sõlmede vahel, millel on palju naabreid ja neist vähe
  ühiseid.
- **`mds`**: võtab teie `len` väärtuse tegeliku kaugusena. Igal serval peaks see olema.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

Väärtusega `2` on lühikesed kaugused olulisemad kui pikad. Väärtusega `1` on vahe väiksem.
Muud arvud annavad hoiatuse.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Töötab koos määranguga `mode=ipsep`. Määranguga `diredgeconstraints=true` on servad suunatud
alla. Määranguga `diredgeconstraints=hier` pannakse ka sõlmed tasanditele. dot-engine'is võib
see väärtus panna sõlme paari punkti kaugusele sellest, kus see on Graphvizil.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

Väikseim kaugus kahe tasandi vahel, `mode=hier` ja `diredgeconstraints` jaoks, tollides.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Millal hiljemalt peatuda. Väike arv näitab, kuidas joonis tekib:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Peatub, kui samm muudab vähem kui see. Suurem arv on kiirem ja vähem täpne.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Kui kaugele sõlm igal sammul liigub. Ainult `mode=KK` puhul.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

Kaugus sõlmede vahel, mida ükski serv ei ühenda, tollides. Ainult `mode=KK` puhul. Teised
režiimid [pakivad](./packing) graafi osad kokku, mida see ka ei ütleks.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Loe lisaks

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), `mode=major` kohta
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), `mode=KK` kohta

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/model/), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
