---
description: Bir grafa uyan motoru bulun
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Yerleşim motoru seçme

Her şeyin nereye gideceğine yerleşim motoru karar verir. Aynı graf başka bir motorla
bambaşka görünür.

| Grafınız | Motor |
|---|---|
| Bir yönü var: adımlar, bir hiyerarşi, bağımlılıklar | [`dot`](./dot) |
| Birkaç yüz düğüme kadar, yönü olmayan bir ağ | [`neato`](./neato) |
| Kümeleri olan bir ağ | [`fdp`](./fdp) |
| Binlerce düğümü olan bir ağ | [`sfdp`](./sfdp) |
| Halkalardan oluşuyor | [`circo`](./circo-twopi#circo) |
| Her şeyin başladığı bir merkezi var | [`twopi`](./circo-twopi#twopi) |
| Yan yana konacak bir dikdörtgenler topluluğu | [`osage`](./osage-patchwork#osage) |
| Büyüklükleri alan olarak gösteriyor | [`patchwork`](./osage-patchwork#patchwork) |
| Konumları zaten var | [`nop`](./positions#nop) |

Bilmiyorsanız `dot` ile başlayın. Her motorun Graphviz'i ne kadar yakından izlediği
[Yerleşim motorları](/tr/guide/engines) sayfasındadır.

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Motoru grafın içinde seçer. Programın istediği motora üstün gelir. Bilinmeyen bir ad
hatadır.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
