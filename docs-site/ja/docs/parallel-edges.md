---
description: 2 つのノード間に複数のエッジを描くか、まとめます
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 平行なエッジと共有するエッジ

エッジを 2 回書くと、エッジは 2 本になります。1 本だけにするには、
[`strict`](./graphs#syntax-strict) を使います。

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

エッジの名前です。同じ `key` でもう一度エッジを書くと、それは同じエッジで、
そのエッジを変更することになります。`key` がなければ、2 本目のエッジになります。

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

エッジ自体に書く必要があります。`edge [key=x]` では何もしません。`strict` の
グラフでは、2 本目のエッジを作ることはできません。

## 1 本のエッジに複数の線 {#parallel}

<KeywordFacts ids="color:parallel" />

`:` で区切った色のリストを指定すると、色ごとに 1 本ずつ、線が並んで描かれます。
矢印は最初の色になります。

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` はすき間を残すので、二重線になります。

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

しばらく同じ方向に進むエッジをまとめます。dot では、その部分をエッジが
共有します。

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

すべてのエンジンで、同じノード間の 2 本のエッジは 1 本になり、最初のエッジの
色が保たれます。dot では、`a -> b` と `b -> a` が、2 つの矢印を持つ 1 本の線に
なります。dot では、ラベルが異なるエッジは別々のままです。

## samehead と sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

同じ `samehead` を持つエッジは、終わる側で 1 点に集まり、同じ `sametail` を持つ
エッジは、1 点から始まります。値には好きな単語を使えます。

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

これは、その端の[ポート](./ports)の代わりになります。
