---
description: 한 레이블에 굵은 글자, 색, 크기를 섞습니다
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML 유사 레이블: 텍스트

따옴표 대신 `<`와 `>` 사이에 쓴 레이블은 단어마다 모양을 바꿀 수
있습니다.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

주의할 점:

- HTML처럼 보일 뿐입니다. 요소는 이 페이지의 것,
  [표](./html-tables)를 위한 것, 그리고 수식을 위한
  [`MATH`](./math#math)가 전부입니다.
- 모든 요소를 닫으세요. `<BR>`이 아니라 `<BR/>`입니다.
- 텍스트의 `&`, `<`, `>`는 `&amp;`, `&lt;`, `&gt;`로 쓰세요.
- `\n` 등 백슬래시 코드는 동작하지 않습니다. `<BR/>`을 사용하세요.

잘못 쓰면 노드는 레이블 없이 그려지고 오류가 납니다. Graphviz의
`dot` 명령은 아무것도 그리지 않습니다.

## 굵게, 기울임, 선 {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

굵게, 기울임, 그리고 텍스트의 아래, 위, 가운데를 지나는 선입니다. 하나
안에 다른 하나를 넣을 수 있습니다.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## 아래 첨자와 위 첨자 {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

텍스트를 아래나 위로 옮깁니다. 작아지지는 않습니다. 작게 하려면
`FONT`로 감싸세요.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## 새 줄 {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN`은 거기서 **끝나는** 줄이 어디에 놓이는지 정합니다. 그러므로
마지막 줄의 끝에도 하나를 넣으세요.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

DOT 파일 자체의 줄 바꿈은 나타나지 않지만, 다음 줄 첫머리의 공백은
나타납니다. 그러니 텍스트를 들여 쓰지 마세요.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

안에 있는 것의 색, 글꼴, 크기를 바꿉니다. 지정하지 않은 것은 바깥의
설정 그대로입니다.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## 주석 {#comment}

<KeywordFacts ids="html:comment" />

`<!--`와 `-->` 사이의 텍스트는 제외됩니다.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/shapes.html#html)를 바탕으로 합니다.*
