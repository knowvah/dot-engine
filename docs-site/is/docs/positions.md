---
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
description: Segðu hvar hnútar eiga að vera, og láttu aðeins teikna
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Þínar eigin staðsetningar

Þú getur fest suma hnúta og látið vélina raða hinum. Eða þú getur gefið allar staðsetningar, og
þá teiknar dot-engine aðeins.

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

Hvar miðja hnúts er: `x,y`, með `y` upp á við. Einingin fer eftir vélinni.

- Í **neato** og **fdp** er hún tommur. Hnúturinn byrjar þar, en færist. Með `!` í lokin helst
  hann þar.
- Í **nop** er hún punktar, og hnúturinn færist aldrei.

Hinar vélarnar hunsa það. Teikningin er færð þannig að hún byrji neðst til vinstri, svo aðeins
fjarlægðirnar skipta máli.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Á legg geymir `pos` punktana í línu hans. Aðeins `nop2` les það.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Það sama og `!`, en fyrir marga hnúta í einu.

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

Hve margar af þínum einingum gera eina tommu. Með `72` getur þú skrifað punkta.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop og nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Tvö nöfn á einni vél. Hún heldur öllum hnútum þar sem þeir eru og finnur aðeins línurnar fyrir
leggina. Notaðu hana fyrir graf sem hefur þegar uppsetningu, eins og í úttaki
[`dot`](./formats#dot). Ef hnútur hefur ekkert `pos` er það villa.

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

Það sama í Graphviz er `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Heldur líka línum leggjanna og stöðum merkjanna, ef grafið hefur þær. Það sama og `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Skilur tölurnar eftir eins og þær eru í stað þess að færa teikninguna neðst til vinstri. Í
dot-engine virkar það aðeins með `nop`. Í Graphviz virkar það líka með neato. Þú sérð það
í textasniðunum, þar sem staðsetningarnar eru.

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

Hvar hnútarnir eru áður en vélin byrjar. Önnur byrjun getur gefið aðra teikningu. Ef þín
virðist flækt skaltu prófa nokkrar tölur.

- **Tala** dreifir hnútunum. Sama talan gefur sömu teikninguna.
- **`regular`** setur þá á hring.
- **`self`** lætur neato finna byrjun sjálft.
- **`random`**: í Graphviz, önnur teikning í hvert sinn. Í dot-engine er það alltaf sú sama.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Snýr teikningunni þannig að fyrsti leggurinn liggi flatur, með fyrsta hnútinn vinstra megin.
Tala er hornið sem leggurinn fær í staðinn.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim og dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Hve margar víddir uppsetningin hefur. Með `3` hefur vélin meira pláss til að greiða úr grafinu,
og þú sérð niðurstöðuna ofan frá. `dimen` segir hve mörgum þeirra er haldið fyrir úttakið. Ef
þú stillir aðeins `dimen` gildir það fyrir bæði.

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

Þriðja hnitið, fyrir `dim=3`. Það er skrifað í úttakið, en teikning sýnir það ekki.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/pos/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
