---
description: 노드, 에지, 그래프의 텍스트를 씁니다
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 레이블

레이블은 눈에 보이는 텍스트입니다. 노드는 레이블을 주기 전까지 이름을
보여 줍니다. 에지, 클러스터, 그래프에는 자체 레이블이 없습니다.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

그래서 노드는 쓰기 쉬운 짧은 이름과 긴 레이블을 가질 수 있습니다.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

텍스트는 두 가지 형식 중 하나입니다. 따옴표 안이면 평범한 텍스트이며,
아래에 설명하는 코드를 씁니다. `<`와 `>` 사이면
[HTML 유사](./html-text) 텍스트이며, 일부를 굵게 하거나 다른 색으로 할
수 있습니다.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""`은 노드를 비워 둡니다. [레코드](./records)에서는 레이블이
노드를 필드로 나누기도 합니다.

## 새 줄 {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

새 줄을 만드는 코드는 세 가지입니다. 코드는 거기서 **끝나는** 줄이
어디에 놓이는지도 정합니다. `\n`은 가운데, `\l`은 왼쪽, `\r`은
오른쪽입니다.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

텍스트를 모두 왼쪽에 두려면 마지막 줄도 `\l`로 끝내세요. 그러지 않으면
마지막 줄은 가운데에 놓입니다.

텍스트의 줄은 자동으로 나뉘지 않습니다. 레이블이 길면 노드가
넓어집니다.

## 텍스트 속의 이름 {#type-escstring}

<KeywordFacts ids="type:escString" />

일부 코드는 이름을 대신합니다. 이런 레이블을 모든 노드나 에지에 한 번만
지정하면, 각각 자기 것을 보여 줍니다. 이 코드는 레이블과 링크에서는
그대로 동작합니다. 툴팁에서는 백슬래시를 두 개 쓰세요. 노드에 포인터를 올리면 툴팁이 보입니다.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

백슬래시를 쓰려면 두 개를 쓰세요: `"C:\\temp"`.

## \N, \G, \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N`은 노드의 이름입니다. 노드에서만 동작합니다.
- `\G`는 레이블이 속한 그래프 또는 클러스터의 이름입니다.
- `\L`은 레이블 자체입니다. 레이블이 아니라 링크와 툴팁을 위한 것입니다.

[툴팁](./links#tooltip)에서는 이 코드들과 `\E`, `\T`, `\H`에 백슬래시가 두 개
필요합니다. `\\N`처럼 씁니다. 하나만 쓰면 글자만 나옵니다. Graphviz에서도
마찬가지입니다.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T, \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

에지에 쓰는 코드입니다. `\T`는 꼬리에 있는 노드의 이름, `\H`는 머리에
있는 노드의 이름이며, `\E`는 둘 다이고 사이에 연산자가 들어갑니다.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## 특수 문자 {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

어떤 문자든 그대로 입력할 수 있습니다. 또는 HTML 방식으로 이름이나
번호로 쓸 수 있습니다: `&eacute;`, `&#945;`, `&#x3b1;`. 없는 이름은 쓴
그대로 남습니다.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

`\l`과 `\r`이 무엇을 기준으로 하는지 정합니다. 기본값은 노드의
가장자리입니다. `true`이면 텍스트에서 가장 넓은 줄이 기준이 되므로,
줄들이 함께 모여 있습니다.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphviz 문서는 에지, 클러스터, 그래프에도 이 속성을 나열합니다.
거기에서는 아무 일도 하지 않습니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attr-types/escString/)를 바탕으로 합니다.*
