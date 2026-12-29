---
description: Öelge, kuhu sõlmed lähevad, ja ainult joonistage
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Oma asukohad

Võite mõned sõlmed fikseerida ja lasta mootoril teised paigutada. Või võite anda kõik
asukohad ja dot-engine ainult joonistab.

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

Kus on sõlme keskpunkt: `x,y`, kus `y` on suunatud üles. Ühik sõltub mootorist.

- **neato**-s ja **fdp**-s on need tollid. Sõlm alustab sealt, kuid liigub. Kui lõpus on
  `!`, jääb see paigale.
- **nop**-is on need punktid ja sõlm ei liigu kunagi.

Teised mootorid eiravad seda. Joonist nihutatakse nii, et see algaks all vasakul, seega
loevad ainult kaugused.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Serval hoiab `pos` selle joone punkte. Seda loeb ainult `nop2`.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Sama mis `!`, kuid korraga paljude sõlmede jaoks.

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

Mitu teie ühikut moodustavad tolli. Väärtusega `72` saate kirjutada punktides.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop ja nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Kaks nime ühele mootorile. See jätab kõik sõlmed sinna, kus need on, ja leiab ainult jooned
servade jaoks. Kasutage seda graafi jaoks, millel on paigutus juba olemas, nagu vormingu
[`dot`](./formats#dot) väljundis. Kui sõlmel pole `pos` väärtust, on see viga.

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

Graphvizis on sama `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Säilitab ka servade jooned ja siltide kohad, kui graafil need on. Sama mis `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Jätab arvud selliseks, nagu need on, selle asemel et nihutada joonist alla vasakule.
dot-engine'is töötab see ainult mootoriga `nop`. Graphvizis töötab see ka neato puhul. Seda
näete tekstivormingutes, kus on asukohad.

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

Kus sõlmed on enne, kui mootor alustab. Teine algus võib anda teise joonise. Kui teie oma
näib sassis, proovige mõnda arvu.

- **Arv** puistab sõlmed laiali. Sama arv annab sama joonise.
- **`regular`** paneb need ringile.
- **`self`** paneb neato ise alguse leidma.
- **`random`**: Graphvizis iga kord teine joonis. dot-engine'is on see alati sama.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Pöörab joonist nii, et esimene serv on horisontaalne, esimene sõlm vasakul. Arv on nurk,
mille serv selle asemel saab.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim ja dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Mitu mõõdet paigutusel on. Väärtusega `3` on mootoril rohkem ruumi graafi lahti harutada ja
te näete tulemust ülalt. `dimen` on see, mitu neist väljundisse jäetakse. Kui määrate ainult
`dimen`, loeb see mõlema kohta.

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

Kolmas koordinaat, `dim=3` jaoks. See kirjutatakse väljundisse, kuid joonis seda ei näita.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/pos/), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
