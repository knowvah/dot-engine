---
description: 에지의 양 끝 모양을 고르세요
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 화살촉

`digraph`에서는 모든 에지가 화살표로 끝납니다. 그 모양과 크기를 고를 수
있고, 반대쪽 끝에도 하나를 둘 수 있습니다.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

어느 끝에 화살표가 있는지 지정합니다. 그림만 바꿉니다. `a -> b`에서 `a`는
여전히 `b`보다 위에 있습니다.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

무방향 `graph`에는 `dir`를 설정하기 전까지 화살표가 없습니다.

## arrowhead와 arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

에지의 끝과 시작의 모양입니다. `arrowtail`은 `dir=both` 또는 `dir=back`일
때에만 나타납니다. 아무 일도 하지 않는 것처럼 보이는 흔한 이유입니다.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

이름은 소문자입니다. 알지 못하는 이름이면 dot-engine은 보통 화살표를
그립니다. Graphviz는 아무것도 그리지 않고 경고를 씁니다.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

화살표를 크게 또는 작게 만듭니다. `2`는 두 배 큽니다. 선이 굵어도 화살표가
커집니다.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## 삼각형 {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

보통 화살표와, 그것을 뒤집은 모양입니다. `empty`와 `invempty`는 `onormal`과
`oinv`의 옛 이름입니다.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## 사각형, 점, 선 {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## 뾰족한 끝과 곡선 {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open`은 `vee`의 옛 이름입니다. `crow`는 데이터베이스 다이어그램에서
"여럿"을 뜻하는 기호입니다.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## 화살표 없음 {#none}

<KeywordFacts ids="arrow:none" />

선이 노드까지 이어집니다. [여러 모양의 나열](#multiple) 안에서 `none`은
짧은 맨 선 한 토막입니다.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## 속이 빈 모양과 반쪽 모양 {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

이름 앞에 붙이는 글자입니다:

- `o`는 모양의 속을 비웁니다. `normal`, `inv`, `box`, `diamond`, `dot`에
  적용됩니다.
- `l`은 에지를 따라 볼 때 왼쪽 절반만, `r`은 오른쪽 절반만 그립니다. `dot`을
  제외한 모든 모양에 적용됩니다.

둘 다 쓸 수 있습니다: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

글자 뒤에는 언제나 모양을 쓰세요. 글자만 있으면 Graphviz에서는 보통
화살표를 뜻하지만, dot-engine은 무시합니다.

## 옛 글자 {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e`는 `o`와 같고, `half`는 `l`과 같습니다. 옛 파일에서 `ediamond`,
`halfopen` 같은 형태로 볼 수 있습니다.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## 여러 모양 {#multiple}

<KeywordFacts ids="arrow:multiple" />

이름을 네 개까지 이어서 쓸 수 있습니다. 첫 번째가 노드 바로 옆의
모양입니다.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/arrows.html)를 바탕으로 합니다.*
