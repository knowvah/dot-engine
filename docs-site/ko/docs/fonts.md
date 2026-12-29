---
description: 글꼴, 크기, 색을 바꿉니다
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 글꼴

따로 지정하지 않으면 텍스트는 검은색, 14포인트 높이의 Times입니다.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

그래프, 노드, 에지는 서로 따로 설정합니다. 모든 곳에 한 글꼴을 쓰려면
세 번 지정하세요:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

레이블의 일부만 바꾸려면 [HTML 유사 텍스트](./html-text#font)를
참조하세요.

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

글꼴의 이름입니다. 글꼴은 그림에 포함되지 않습니다. 그림을 보는
사람에게 그 글꼴이 있어야 하며, 없으면 다른 글꼴이 보입니다. 목록으로
쓰려면 CSS처럼 이름 사이에 쉼표를 넣으세요. 그 가운데 처음으로 있는
글꼴이 사용됩니다.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

하이픈 뒤의 `Bold`, `Italic`, `Oblique`는 모든 PostScript 프린터에 있는
글꼴에서 동작합니다. Times, Helvetica, Courier 등이 그렇습니다. 다른
글꼴에는 `<B>`나 `<I>`를 쓴 [HTML 유사 레이블](./html-text)을
사용하세요.

노드의 크기는 해당 글꼴에서의 텍스트 너비에 맞춰집니다. dot-engine이
너비를 측정하는 방법은
[텍스트 측정](/ko/guide/text-measurement)에 있습니다.

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

포인트 단위의 크기입니다. 노드도 그에 따라 커집니다. 1 이상을
사용하세요. Graphviz는 더 작은 수를 1로 보지만, dot-engine은 아직 그렇게
하지 않습니다.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

텍스트만의 색입니다. `blue` 같은 이름이나 `#3366cc` 같은 코드를
사용하세요.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

두 가지 값은 여기서 다르게 동작합니다. `none`은 검은색 텍스트가 되지만,
Graphviz는 텍스트를 전혀 그리지 않습니다. 색 목록도 검은색 텍스트가
되며, 경고가 나옵니다.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

오래된 글꼴 세 가지, Times, Helvetica, Courier의 이름이 SVG에 기록되는
방식입니다. `svg`이면 Helvetica는 `sans-Serif`, Courier는
`monospace`가 됩니다. 이 속성이 없거나 `ps` 또는 `gd`이면 이름을
유지하고 일반 이름을 덧붙입니다: `Helvetica,sans-Serif`. 다른 글꼴은
바뀌지 않습니다.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

이 속성이 필요한 일은 드뭅니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/fontname/)를 바탕으로 합니다.*
