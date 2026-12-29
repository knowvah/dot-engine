---
description: 노드 몇 개를 테두리 상자로 감싸세요
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 클러스터

클러스터는 그래프의 한 부분으로, 둘레에 테두리 상자가 있고 거기에 속하지
않는 것은 그 안에 들어가지 않습니다.

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

다음 레이아웃 엔진이 클러스터를 그립니다: dot, neato, fdp, osage,
patchwork. neato에서는 클러스터의 노드가 한데 모여 있지 않습니다. 그런
경우에는 fdp를 사용하세요. circo, twopi, sfdp는 테두리 상자를 생략합니다.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[서브그래프](./attributes#syntax-subgraph)의 이름이 `cluster`로 시작하면
클러스터이며, 대소문자는 가리지 않습니다. 이름은 표시되지 않습니다. 제목을
달려면 `label`을 설정하세요.

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- 클러스터는 다른 클러스터 안에 있을 수 있지만, 두 클러스터가 노드 하나를
  함께 가질 수는 없습니다. 노드는 첫 번째 클러스터에 남습니다.
- 에지도 그 두 노드가 새 노드이면 클러스터에 넣습니다. 그러므로 클러스터
  밖으로 나가는 에지는 중괄호 바깥에 쓰세요.
- dot은 노드가 없는 클러스터를 그리지 않습니다.
- 에지는 클러스터에서 끝날 수 없고,
  [그렇게 보이게만](./cluster-edges) 할 수 있습니다.

테두리 상자의 색은 [`style`](./line-styles#style), `color`,
[`fillcolor`](./fills#fillcolor)로 지정하고, 안쪽의 자리는
[`margin`](./node-size#margin)으로 설정하세요.

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

서브그래프의 이름이 무엇이든 클러스터로 만듭니다. 반대로는 할 수 없습니다.
이름이 `cluster`로 시작하면 `cluster=false`는 아무것도 바꾸지 않습니다.

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

클러스터를 끕니다. `global`과 `none`은 같은 일을 합니다. 테두리 상자가
사라지고, 노드는 더 이상 한데 모이지 않습니다.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
