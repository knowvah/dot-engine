---
description: エッジや、その両端だけにラベルを付けます
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# エッジのラベル

エッジの [`label`](./labels#label) は、エッジの中ほどの脇に置かれます。両端にも
1 つずつ付けられます。

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot は `label` のための場所を作ります。両端のラベルや
[`xlabel`](./label-position#xlabel) のための場所は作らないので、これらはほかの
ものを覆うことがあります。

## headlabel と taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

エッジが終わる場所と、始まる場所の文字です。短くしてください。

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance と labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

両端のラベルを移動します。`labeldistance` はノードからの距離で、`2` は通常の
2 倍です。`labelangle` はエッジの端を中心にラベルを回します。単位は
反時計回りの度で、`0` は線上です。

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

dot の図で一部のエッジだけがこれらを設定すると、別のエッジのラベルが図の端で
切れることがあります。これを避けるには、すべてのエッジに設定してください。
Graphviz ではこうなりません。

## labelfontname、labelfontsize、labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

両端のラベルのフォントです。中ほどの `label` は、
[`fontname`](./fonts#fontname)、`fontsize`、`fontcolor` の指定のままです。

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

ラベルがほかのエッジやノードの上に重なることを許します。その場合、図の幅を
狭くできることがあります。

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

ラベルに下線を引き、線でエッジとつなぎます。どのエッジのラベルかがはっきり
します。

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

エッジに沿ってラベルを書きます。`label` にだけ働き、HTML ライクなラベルには
働きません。Graphviz のドキュメントには記載がありません。

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
