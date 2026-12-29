---
description: 노드를 쓴 순서대로 유지하세요
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 랭크 안의 순서

dot은 에지가 가장 적게 교차하는 순서를 찾습니다. 그런 순서가 둘 이상이면
노드를 쓴 순서가 반영됩니다. 그러므로 원하는 순서대로 노드의 이름을 먼저
쓰세요:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

한 랭크의 노드 사이에 보이지 않는 에지를 두면 순서대로 놓인다는 글을
읽었을 수 있습니다. 그런 에지는 dot이 이미 찾은 순서를 뒤집지 않습니다.
Graphviz도 버전 16.1.1부터 그렇습니다. 그 전에는 동작했습니다.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

`out`이면 노드에서 나가는 에지가 쓴 순서대로 왼쪽에서 오른쪽으로
놓여야 합니다. `in`이면 들어오는 에지가 그렇게 됩니다.

동작하지 않는 경우가 많습니다. dot이 이미 찾은 순서를 뒤집지 못하며,
Graphviz도 버전 16.1.1부터 마찬가지입니다. 대신 위에서처럼 원하는 순서대로
노드의 이름을 쓰세요.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

그래프에 지정하면 모든 노드에 적용됩니다. 노드에 지정하면 그 노드에만
적용됩니다. 교차하는 에지가 늘어날 수 있습니다.

## group {#group}

<KeywordFacts ids="attribute:group" />

같은 그룹의 노드 사이에 있는 에지는 곧게 유지되고, 다른 것들은 그 길에서
비켜납니다. 값은 아무 단어나 됩니다.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

그룹 없이 에지를 더 곧게 만들려면 [`weight`](./edge-length#weight)를
사용하세요.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/ordering/)를 바탕으로 합니다.*
