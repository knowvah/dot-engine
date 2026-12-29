---
description: Frá tveimur hnútum að klösum og færslum (record), skref fyrir skref
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kennsla: fyrstu teikningarnar þínar

Þessi kennsla byrjar á tveimur hnútum og endar á klösum, töflum og stórri teikningu. Þú
þarft ekkert að kunna á DOT. Breyttu dæmunum jafnóðum: teikningin fylgir með og
**Endurstilla** sækir upprunalega dæmið aftur.

## Fyrsta grafið

Teikning af skrefum, köllum eða hæði hefur stefnu, svo hún byrjar á `digraph`, sem
stendur fyrir „directed graph“ (stefnt graf). Ör býr til legg frá einum hnút til annars.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Þú sagðir ekki hvar neitt ætti að vera. Uppsetningarvélin, dot, sá um það: hún setur
upphaf leggs fyrir ofan enda hans. Hnútur er til um leið og þú nefnir hann.

Keðja sparar innslátt og slaufusvigar leiða til nokkurra hnúta í einu:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Síðasta línan liggur aftur að byrjuninni. dot snýr slíkum legg við meðan hún leitar að
stigunum og teiknar örina í rétta átt. Meira um hvað skrá getur innihaldið:
[Gröf, hnútar og leggir](./graphs).

## Nöfn og merki

Nafn er eitt orð eða texti í gæsalöppum. Teikningin sýnir nafnið, nema þú setjir `label`.
Þá getur nafnið verið stutt og tveir hnútar geta sýnt sama textann.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Eigindir á borð við `label` fara í hornklofa á eftir hnút eða legg. `\n` í merki byrjar
nýja línu. Sjá [Merki](./labels) um afganginn.

## Lögun og litir

`shape` breytir útlínunni, `style` því hvernig hún er teiknuð og `color` litnum. Settu
fleiri en eina í sömu hornklofana.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Til að stilla eitthvað fyrir alla hnúta skrifarðu `node [...]` og fyrir alla leggi
`edge [...]`. Það gildir um það sem kemur **á eftir**: hér kom `drög` of snemma til að
verða rétthyrningur.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Notaðu fáa liti og breyttu einu í einu. Á dökkri fyllingu er `fontcolor=white` auðlesnara.
Allt sem hægt er að velja um: [Lögun hnúta](./shapes), [Línur og horn](./line-styles),
[Örvaroddar](./arrows) og [Litir](./colors).

## Frá vinstri til hægri

Eigind á sérstakri línu gildir um allt grafið. `rankdir=LR` lætur teikninguna liggja til
hægri, sem hentar oft löngum merkjum.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Hnútar á einu stigi

dot setur hnúta á stig sem kallast þrep. Til að hafa hnúta hlið við hlið seturðu þá í
slaufusviga með `rank=same`. Tímalína virkar þannig: árin mynda keðju og hver atburður
deilir þrepi með ári sínu.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Meira um þetta í [Þrep](./ranks).

## Klasar

Til að teikna ramma utan um nokkra hnúta seturðu þá í `subgraph` sem ber nafn sem byrjar
á `cluster`. Með hvaða öðru nafni sem er kemur enginn rammi. `labeljust=l` setur titlana
vinstra megin, þar sem þeir eru ekki fyrir leggnum.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Leggur getur líka endað á rammanum. Stilltu `compound=true`, leiddu legginn að hnút inni
í honum og nefndu klasann í `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Meira: [Klasar](./clusters) og [Leggir að klösum](./cluster-edges).

## Hnútar með reitum

Hnútur með `shape=record` er klofinn við hvert `|` í merki sínu. Gefðu reit nafn í `<…>`
og þá getur leggur endað á honum: skrifaðu hnútinn, tvípunkt og reitinn.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` gerir hnútana eins lága og texti þeirra leyfir. Ef þú vilt liti í stökum
reitum, eða reiti sem ná yfir margar raðir, skrifaðu þá merkið sem
[töflu](./html-tables) í staðinn. Sjá líka [Færslur (record)](./records) og
[Hvar leggir snerta hnút](./ports).

## Þegar teikningin stækkar

Þetta er stærra graf með klösum, sameiginlegu útliti og leggjum á milli hlutanna:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Eftirfarandi hjálpar þegar þröngt verður í teikningu:

- **Pláss.** `nodesep` er bilið milli hnúta, `ranksep` bilið milli þrepa. Sjá
  [Bil](./spacing).
- **Beinar meginlínur.** Legg með hátt `weight` er haldið stuttum og beinum. Sjá
  [Lengd og vægi leggja](./edge-length#weight).
- **Færri línur.** `concentrate=true` sameinar leggi sem liggja hlið við hlið. Sjá
  [Samsíða og sameiginlegir leggir](./parallel-edges#concentrate).
- **Mesta stærð.** Með `size="6,4"` er stærri teikning minnkuð þar til hún rúmast á 6 sinnum
  4 tommum, texti meðtalinn. Sjá
  [Stærð teikningar](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Breyttu litlu í einu og skoðaðu teikninguna í hvert sinn. dot virkar best með fáum
reglum og einn leggur í viðbót getur fært allt til. Hún vinnur í fjórum skrefum, sem
hjálpar til við að sjá hvað eigind getur gert:

1. Hún gefur hverjum hnút þrep. `rank`, `minlen` og `constraint` skipta máli hér.
2. Hún raðar hnútunum á hverju þrepi þannig að fáir leggir skerist.
3. Hún finnur staðina og heldur leggjum stuttum. `weight` og `nodesep` skipta máli hér.
4. Hún teiknar leggina í kringum hnútana. `splines` segir hvernig.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
útskýrir þau til fulls.

## Næstu skref

- Fyrir tengslanet, eða hvaðeina án stefnu, haltu áfram með
  [neato-kennsluna](./tutorial-neato).
- Til að finna lykilorð, sjá [Lykilorð frá A til Z](./a-z).
- Til að setja teikningar á þinn eigin vef, sjá [Að velja viðbót](./plugins). Til að búa
  þær til í þínum eigin kóða, sjá [Fyrstu skref](/is/guide/getting-started).

*Þessi kennsla er löguð eftir
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) eftir Emden R. Gansner,
Eleftherios Koutsofios og Stephen North, hluta af skjölun Graphviz, með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
