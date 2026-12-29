---
description: İki düğüm arasına birkaç kenar çizin ya da onları birleştirin
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Paralel ve ortak kenarlar

Bir kenarı iki kez yazarsanız iki kenar olur. Yalnızca bir tane olması için
[`strict`](./graphs#syntax-strict) kullanın.

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Bir kenarın adı. Bir kenarı aynı `key` ile yeniden yazarsanız o aynı kenardır ve onu
değiştirirsiniz. `key` olmasaydı ikinci bir kenar olurdu.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Kenarın kendisinde olmalıdır; `edge [key=x]` içinde bir şey yapmaz. `strict` bir grafta
ikinci bir kenar oluşturamaz.

## Bir kenar için birkaç çizgi {#parallel}

<KeywordFacts ids="color:parallel" />

Aralarında `:` olan bir renk listesi, her biri için yan yana bir çizgi çizer. Ok ilk rengi
alır.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` bir boşluk bırakır, bu da çift çizgi verir.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Bir süre aynı yoldan giden kenarları birleştirir. dot'ta o kısmı paylaşırlar.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Bütün motorlarda, aynı düğümler arasındaki iki kenar tek kenar olur ve ilkinin rengini korur.
dot'ta `a -> b` ve `b -> a` iki oklu tek bir çizgi olur. Orada, farklı etiketli kenarlar ayrı
kalır.

## samehead ve sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Aynı `samehead` değerine sahip kenarlar bittikleri yerde tek bir noktada buluşur, aynı
`sametail` değerine sahip olanlar da tek bir noktadan başlar. Değer, istediğiniz herhangi bir
sözcüktür.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

O uçta bir [portun](./ports) yerini alır.
