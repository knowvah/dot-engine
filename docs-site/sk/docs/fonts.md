---
description: Zmeňte písmo, jeho veľkosť a farbu
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Písma

Text je čierny, vysoký 14 bodov a v písme Times, pokiaľ nepoviete inak.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Graf, uzly a hrany sa nastavujú oddelene. Ak chcete všade jedno písmo, nastavte ho trikrát:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Ak chcete zmeniť len časť popisku, pozrite si [text v štýle HTML](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Názov písma. Písmo nie je súčasťou kresby: kto sa na ňu pozerá, musí ho mať, inak uvidí iné. Ak
chcete zoznam, dajte medzi názvy čiarky, ako v CSS. Použije sa prvé, ktoré je k dispozícii.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` a `Oblique` za spojovníkom fungujú pri písmach, ktoré má každá PostScriptová
tlačiareň: patria medzi ne Times, Helvetica a Courier. Pri iných písmach použite
[popisok v štýle HTML](./html-text) s `<B>` alebo `<I>`.

Veľkosť uzlov sa určuje podľa šírky textu v danom písme. Ako ju dot-engine meria, opisuje
stránka [Meranie textu](/sk/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Veľkosť v bodoch. Uzly rastú s ňou. Použite 1 alebo viac: Graphviz berie menšie číslo ako 1
a dot-engine zatiaľ nie.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Farba len textu. Použite názov, napríklad `blue`, alebo kód, napríklad
`#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Dve hodnoty tu fungujú inak. `none` dáva čierny text, kým Graphviz nenakreslí žiadny text. Aj
zoznam farieb dáva čierny text, s varovaním.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Ako sa do SVG zapisujú názvy troch starých písem: Times, Helvetica a Courier. So `svg` sa z
Helvetica stane `sans-Serif` a z Courier `monospace`. Bez neho, alebo s `ps` či `gd`, sa názov
zachová a pridá sa všeobecný: `Helvetica,sans-Serif`. Ostatné písma sa nemenia.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Potrebujete ho len zriedka.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/fontname/), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
