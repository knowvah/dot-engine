---
description: Soldan sağa çizin
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Yön

dot yukarıdan aşağıya çizer. Uzun adlar ya da zaman içindeki adımlar için soldan sağa çoğu
kez daha iyidir.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

İlk harf çizimin nerede başladığı, ikincisi nerede bittiğidir: `T` üst, `B` alt, `L` sol ve
`R` sağdır.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Bilinmesi gerekenler:

- Bütün graf içindir. Bir kümede bir şey yapmaz.
- Harfleri büyük yazın. Başka her değer, uyarı vermeden `TB` sayılır.
- `LR` ve `RL` ile bir [kaydın](./records) alanları soldan sağa değil, yukarıdan aşağıya
  gider.
- Bir düğümün genişliği ve yüksekliği olduğu gibi kalır; `n`, `e`, `s` ve `w`
  [yanları](./ports) da öyle.
- [`nodesep`](./spacing#nodesep) her zaman aynı sıradaki düğümler arasındaki boşluktur,
  [`ranksep`](./spacing#ranksep) ise sıralar arasındaki boşluktur.
