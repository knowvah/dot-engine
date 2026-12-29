---
description: 에지나 그 양 끝에만 레이블을 다세요
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 에지 레이블

에지의 [`label`](./labels#label)은 에지 가운데의 옆에 놓입니다. 양 끝에도
하나씩 둘 수 있습니다.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot은 `label`을 위한 자리를 만듭니다. 양 끝의 레이블이나
[`xlabel`](./label-position#xlabel)을 위한 자리는 만들지 않으므로, 이것들은
다른 것을 가릴 수 있습니다.

## headlabel과 taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

에지가 끝나는 곳과 시작하는 곳의 텍스트입니다. 짧게 쓰세요.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance와 labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

양 끝의 레이블을 옮깁니다. `labeldistance`는 노드에서 얼마나 떨어지는지를
나타냅니다. `2`는 보통보다 두 배 멉니다. `labelangle`은 레이블을 에지의 끝
둘레로 시계 반대 방향으로 도 단위만큼 돌립니다. `0`은 선 위입니다.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

dot 그림에서 일부 에지만 이 속성들을 설정하면, 다른 에지의 레이블이 그림의
테두리에서 잘릴 수 있습니다. 이를 피하려면 모든 에지에 설정하세요.
Graphviz에서는 이런 일이 일어나지 않습니다.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

양 끝 레이블의 글꼴입니다. 가운데의 `label`은
[`fontname`](./fonts#fontname), `fontsize`, `fontcolor`의 글꼴을
유지합니다.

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

레이블이 다른 에지와 노드 위에 겹쳐 놓일 수 있게 합니다. 그러면 그림이 더
좁아질 수 있습니다.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

레이블에 밑줄을 긋고 선으로 에지에 이어서, 어느 에지의 레이블인지 분명하게
합니다.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

레이블을 에지를 따라 씁니다. `label`에서만 동작하며, HTML 유사 레이블에는
동작하지 않습니다. Graphviz 문서에는 이 속성이 언급되어 있지 않습니다.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
