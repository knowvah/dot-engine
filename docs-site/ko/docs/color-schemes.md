---
description: 서로 잘 어울리는 색을 사용하세요
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 색 구성표

색 구성표는 서로 잘 어울리도록 고른 색의 모음입니다. 구성표를 하나 고르고
이름 대신 번호를 씁니다.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

이것들은 지도용으로 만든 ColorBrewer의 구성표입니다. 이름은 두 부분으로
이루어집니다. 계열의 이름과, 원하는 색의 개수입니다.
가장 적게는 3이고, 가장 많게는 8, 9, 11 또는 12이며 계열에 따라
다릅니다. 그래서 `blues3`에는 파랑이 세 가지, `blues9`에는 아홉 가지
있습니다. 개수가 충분한 것 가운데 가장 작은 것을 고르세요. 색을 구별하기가
가장 쉽습니다.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

노드, 에지, 클러스터 또는 그래프의 모든 색에 쓰는 구성표입니다. 번호를 쓰는
곳에 설정하세요. 그래프에 설정하면 노드와 에지에는 적용되지 않습니다.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2`는 다른 구성표에서 색 하나를 가져옵니다. `red` 같은 이름은 번호와
함께 계속 쓸 수 있습니다. 구성표에 없는 번호를 주면 검정이 되고 경고가
나옵니다.

## 한 가지 색, 밝음에서 어두움으로 {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

양을 나타낼 때 씁니다. 어두울수록 많습니다.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## 두세 가지 색, 밝음에서 어두움으로 {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

이것도 양을 나타냅니다. 글자는 색을 뜻합니다. `bugn`은 파랑에서 초록으로,
`ylorrd`는 노랑에서 주황을 거쳐 빨강으로 갑니다.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### 그 밖의 구성표 {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## 한 색에서 다른 색으로 {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

평소보다 "적음"과 "많음"처럼 가운데가 있는 값에 씁니다. 가운데는 밝고 양
끝은 어둡습니다.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### 그 밖의 구성표 {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## 서로 다른 것들 {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

순서가 없는 그룹에 씁니다. `paired`에서는 색이 밝은 것과 어두운 것 둘씩
짝을 이룹니다.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### 그 밖의 구성표 {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

이 제품에는 Cynthia Brewer가 개발한 색 사양과 디자인이 포함되어 있습니다
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower, and The
Pennsylvania State University.
