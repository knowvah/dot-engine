---
description: 두 노드 사이에 에지 여러 개를 그리거나 합치세요
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 나란한 에지와 합친 에지

에지를 두 번 쓰면 에지가 두 개 생깁니다. 하나만 두려면
[`strict`](./graphs#syntax-strict)를 사용하세요.

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

에지의 이름입니다. 같은 `key`로 에지를 다시 쓰면 같은 에지이며, 그 에지를
바꾸는 것입니다. `key`가 없으면 두 번째 에지가 됩니다.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

에지 자체에 써야 합니다. `edge [key=x]`에서는 아무 일도 하지 않습니다.
`strict` 그래프에서는 이것으로 두 번째 에지를 만들 수 없습니다.

## 에지 하나에 선 여러 개 {#parallel}

<KeywordFacts ids="color:parallel" />

`:`으로 구분한 색 목록은 색마다 선 하나씩을 나란히 그립니다. 화살표는 첫
번째 색입니다.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis`는 틈을 남기므로 이중선이 됩니다.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

한동안 같은 방향으로 가는 에지를 합칩니다. dot에서는 그 부분을 함께
씁니다.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

모든 레이아웃 엔진에서 같은 노드 사이의 두 에지는 하나가 되며, 첫 번째
에지의 색을 유지합니다. dot에서는 `a -> b`와 `b -> a`가 화살표 두 개가
달린 선 하나가 됩니다. dot에서는 레이블이 서로 다른 에지는 따로
남습니다.

## samehead와 sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

`samehead`가 같은 에지들은 끝나는 곳의 한 점에서 만나고, `sametail`이 같은
에지들은 한 점에서 시작합니다. 값은 아무 단어나 됩니다.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

그쪽 끝의 [포트](./ports)를 대신합니다.
