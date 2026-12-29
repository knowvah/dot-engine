---
description: Keresse meg a gráfhoz illő motort
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Elrendezésmotor választása

Az elrendezésmotor dönti el, mi hová kerül. Ugyanaz a gráf egy másik motorral egészen másképp
néz ki.

| Az Ön gráfja | Motor |
|---|---|
| Van iránya: lépések, hierarchia, függőségek | [`dot`](./dot) |
| Irány nélküli hálózat, legfeljebb néhány száz csúccsal | [`neato`](./neato) |
| Klasztereket tartalmazó hálózat | [`fdp`](./fdp) |
| Több ezer csúcsos hálózat | [`sfdp`](./sfdp) |
| Gyűrűkből áll | [`circo`](./circo-twopi#circo) |
| Van egy középpontja, ahonnan minden indul | [`twopi`](./circo-twopi#twopi) |
| Egymás mellé teendő téglalapok halmaza | [`osage`](./osage-patchwork#osage) |
| Méreteket területként mutat | [`patchwork`](./osage-patchwork#patchwork) |
| Már vannak pozíciói | [`nop`](./positions#nop) |

Ha nem tudja, kezdje a `dot` motorral. Hogy az egyes motorok mennyire pontosan követik a
Graphvizt, azt az [Elrendezésmotorok](/hu/guide/engines) oldal írja le.

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Magában a gráfban választja ki a motort. Elsőbbséget élvez a program által kért motorral
szemben. Az ismeretlen név hiba.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
