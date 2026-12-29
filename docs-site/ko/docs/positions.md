---
description: 노드가 놓일 곳을 정하고, 그리기만 하세요
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 위치 직접 정하기

일부 노드는 고정하고 나머지는 레이아웃 엔진이 놓게 할 수 있습니다. 또는
모든 위치를 주면 dot-engine은 그리기만 합니다.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

노드의 중심 위치입니다. `x,y`로 쓰며, `y`는 위쪽 방향입니다. 단위는
레이아웃 엔진에 따라 다릅니다.

- **neato**와 **fdp**에서는 인치입니다. 노드는 그곳에서 시작하지만
  움직입니다. 끝에 `!`를 붙이면 그 자리에 머뭅니다.
- **nop**에서는 포인트이며, 노드는 절대 움직이지 않습니다.

다른 레이아웃 엔진은 이 속성을 무시합니다. 그림은 왼쪽 아래에서 시작하도록
옮겨지므로, 거리만 의미가 있습니다.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

에지에서 `pos`는 그 선의 점들을 담습니다. 이 값은 `nop2`만 읽습니다.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

`!`와 같지만, 여러 노드에 한 번에 적용합니다.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

여러분이 쓰는 단위 몇 개가 1인치인지 지정합니다. `72`면 포인트로 쓸 수
있습니다.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop과 nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

한 레이아웃 엔진의 두 이름입니다. 모든 노드를 그 자리에 두고 에지의 선만
찾습니다. [`dot`](./formats#dot) 출력처럼 이미 레이아웃이 있는 그래프에
사용하세요. 노드에 `pos`가 없으면 오류입니다.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

Graphviz에서 같은 것은 `neato -n`입니다.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

그래프에 있으면 에지의 선과 레이블의 위치도 유지합니다. `neato -n2`와
같습니다.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

그림을 왼쪽 아래로 옮기지 않고 수치를 그대로 둡니다. dot-engine에서는
`nop`만 이렇게 합니다. neato는 이 속성을 무시하지만, Graphviz에서는 그렇지
않습니다. 결과는 위치가 담기는 텍스트 형식에서 볼 수 있습니다.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

레이아웃 엔진이 시작하기 전에 노드가 있는 곳입니다. 다른 출발점은 다른
그림을 만들 수 있습니다. 그림이 뒤엉켜 보이면 몇 가지 수를 시도해 보세요.

- **수**를 주면 노드를 흩뿌립니다. 같은 수는 같은 그림을 만듭니다.
- **`regular`는** 노드를 원 위에 놓습니다.
- **`self`는** neato가 스스로 출발점을 찾게 합니다.
- **`random`**: Graphviz에서는 매번 다른 그림이 나옵니다. dot-engine에서는
  언제나 같은 그림입니다.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

첫 번째 에지가 수평이 되고 첫 번째 노드가 왼쪽에 오도록 그림을 돌립니다.
수를 주면 그 수가 에지가 대신 갖게 될 각도입니다.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim과 dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

레이아웃이 몇 차원인지 지정합니다. `3`이면 레이아웃 엔진이 그래프를 풀
자리가 더 많아지고, 결과는 위에서 내려다본 모습입니다. `dimen`은 그중 몇
개를 출력에 남길지입니다. `dimen`만 설정하면 둘 다에 적용됩니다.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

`dim=3`에서 쓰는 세 번째 좌표입니다. 출력에는 기록되지만, 그림에는
나타나지 않습니다.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/pos/)를 바탕으로 합니다.*
