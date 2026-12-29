---
description: 공백이 있는 이름, 긴 문자열, 주석을 작성합니다
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 이름, 문자열, 주석

노드의 이름과 속성의 값은 같은 규칙을 따릅니다. 평범한 단어는 그대로
쓸 수 있습니다. 그 밖의 것은 따옴표로 묶습니다.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

따옴표는 써서 틀리는 일이 없습니다. 확실하지 않거나 프로그램이
이름을 쓴다면 모두 따옴표로 묶으세요.

## 평범한 단어 {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

문자, 숫자, `_`를 쓸 수 있지만 숫자로 시작할 수는 없습니다. 다른
언어의 글자도 문자로 칩니다.

```dot sample
digraph {
  first_step -> café
}
```

하이픈은 여기에 들지 않습니다. `a-b`는 오류이고, `"a-b"`는
이름입니다.

## 숫자 {#syntax-number}

<KeywordFacts ids="syntax:number" />

숫자에는 따옴표가 필요 없습니다. 빼기 기호와 소수점이 있어도
됩니다.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

이름은 텍스트로 비교하므로 `1`과 `1.0`은 서로 다른 두 노드입니다.
숫자 바로 뒤의 문자는 둘로 나눕니다. `1a`는 경고를 내고 `1`과 `a`라는
두 노드가 됩니다.

## 따옴표 안 {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

큰따옴표 사이에는 무엇이든 쓸 수 있습니다. 그 안의 따옴표는 `\"`로
씁니다.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a`와 `"a"`는 같은 노드입니다. 따옴표는 이름의 일부가 아닙니다.
[레이블](./labels#type-escstring)에서는 `\`가 들어간 다른 조합에도
의미가 있습니다.

## HTML 유사 {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

`<`와 `>` 사이의 값은 HTML 유사 텍스트로 읽습니다. 레이블에 쓰기
위한 것입니다. [텍스트](./html-text)와 [표](./html-tables)를
참조하세요.

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

꺾쇠괄호도 그 값의 일부입니다. `<a>`와 `"a"`는 서로 다른 두
노드입니다.

## 긴 문자열 {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

문자열을 여러 줄에 나눠 쓰는 방법은 두 가지입니다. 따옴표로 묶은
문자열을 `+`로 잇거나, 따옴표 안에서 줄 끝에 `\`를 쓰세요. 어느
쪽도 텍스트에 줄 바꿈을 넣지 않습니다.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

다음 줄 첫머리의 공백은 문자열의 일부가 되므로, `+` 쪽이 깔끔하게
유지하기 쉽습니다.

## 읽는 사람을 위한 주석 {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

C와 셸 스크립트에서와 같습니다. `//`와 `#`는 줄 끝까지 이어지고,
`/* … */`는 길이에 제한이 없습니다.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

따옴표 안에서는 평범한 텍스트이므로, 문자열 안의 웹 주소는
안전합니다.

## 출력에 남는 주석 {#comment}

<KeywordFacts ids="attribute:comment" />

텍스트는 노드나 에지 옆에 XML 주석으로 SVG에 들어갑니다. 그림에서는
보이지 않습니다. 파일에서 위치를 찾는 데 도움이 됩니다.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/lang.html)를 바탕으로 합니다.*
