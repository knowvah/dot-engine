---
description: 그림 위에 제목을, 노드 옆에 레이블을 둡니다
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 레이블의 위치

그래프의 레이블은 그림 아래에, 클러스터의 레이블은 안쪽 위에, 노드의
레이블은 노드 가운데에 있습니다. 모두 옮길 수 있습니다.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

에지의 레이블은 [에지 레이블](./edge-labels)을 참조하세요.

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

위아래 위치입니다. `t`는 위, `b`는 아래, `c`는 가운데이며, 가운데는
노드에만 있습니다. 노드에서는 노드가 텍스트보다 높을 때 효과가
보입니다.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

그래프가 먼저 지정하면 클러스터는 그 값을 넘겨받습니다.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

그래프와 클러스터 레이블의 왼쪽, 오른쪽 위치입니다: `l`, `c`, `r`.
노드에서는 아무 일도 하지 않습니다. 노드는
[새 줄](./labels#syntax-escape-newline)을 참조하세요.

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

노드나 에지 **옆**에 두는 두 번째 레이블입니다. 레이아웃이 끝난 뒤
자리가 있는 곳에 놓이므로, 아무것도 움직이지 않습니다. 어느 쪽에 둘지는
고를 수 없습니다.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

자리가 없을 때 `xlabel`을 어떻게 할지 정합니다. 기본적으로는 다른 것
위에 겹쳐서라도 그립니다. `false`이면 빼고 경고를 냅니다.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

`false`를 `true`로 바꾸면 레이블이 보입니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/labelloc/)를 바탕으로 합니다.*
