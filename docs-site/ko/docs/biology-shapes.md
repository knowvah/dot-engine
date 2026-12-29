---
description: 유전자 회로를 그립니다
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 합성 생물학 모양

이 스무 가지 모양은 유전자 설계를 그리는 표준인 SBOL Visual을
따릅니다. 대부분은 DNA를 나타내는 선 위에 놓입니다.

```dot sample
digraph {
  node [labelloc=b, height=0.9]
  p [shape=promoter, label="on"]
  r [shape=ribosite, label="cut"]
  c [shape=cds, label="gfp", labelloc=c]
  t [shape=terminator, label="stop"]
  { rank=same; p -> r -> c -> t }
}
```

텍스트는 노드 한가운데, 기호 위에 겹쳐 그려집니다. 두 가지 설정으로
이를 막습니다. `labelloc=b`는 텍스트를 아래에 두고, `0.9` 정도의
`height`는 텍스트의 자리를 만듭니다. 아래 예제들은 이 설정을
사용합니다. `cds`에는 틀이 있으므로 텍스트가 가운데 있어도 됩니다.

## 유전자 {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

읽기가 시작되는 곳, 단백질을 암호화하는 부분(`cds`), 읽기가 끝나는
곳, 그리고 읽히지만 번역되지 않는 부분(`utr`)입니다.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## 절단과 안정성 {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

X 표시는 RNA나 단백질이 잘리는 곳을 나타냅니다. 원은 안정하게
유지해 주는 부분을 나타냅니다. 줄기로 둘을 구별합니다. RNA는 줄기가
점선입니다.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## DNA 만들기 {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

프라이머가 결합하는 곳, 효소가 자르는 곳, 그리고 이웃한 부분을
서로에게서 차단하는 부분입니다.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## 조각의 끝 {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

5′ 또는 3′ 끝에서 한 가닥이 다른 가닥보다 긴 곳, 또는 어느 쪽도 길지
않은 곳입니다.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## 이음매와 서명 {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

두 조각을 이은 자국과, 만든 이를 알려 주는 서열입니다. `signature`에는
틀이 있으므로 텍스트가 가운데 있어도 됩니다.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## 화살표 {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

텍스트가 들어갈 자리가 있는 넓은 화살표로, 오른쪽과 왼쪽을
가리킵니다. 생물학 밖에서도 쓸모가 있습니다.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
