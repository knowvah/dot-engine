---
description: Finn motoren som passer til en graf
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Velge en layoutmotor

En layoutmotor bestemmer hvor alt skal stå. Den samme grafen ser ganske annerledes ut med en
annen.

| Grafen din | Motor |
|---|---|
| Har en retning: steg, et hierarki, avhengigheter | [`dot`](./dot) |
| Er et nettverk uten retning, opptil noen hundre noder | [`neato`](./neato) |
| Er et nettverk med klynger | [`fdp`](./fdp) |
| Er et nettverk med tusenvis av noder | [`sfdp`](./sfdp) |
| Består av ringer | [`circo`](./circo-twopi#circo) |
| Har et sentrum som alt går ut fra | [`twopi`](./circo-twopi#twopi) |
| Er et sett med rektangler som skal ligge side om side | [`osage`](./osage-patchwork#osage) |
| Viser størrelser som arealer | [`patchwork`](./osage-patchwork#patchwork) |
| Har posisjoner allerede | [`nop`](./positions#nop) |

Hvis du ikke vet, begynn med `dot`. Hvor tett hver motor følger Graphviz, står på siden
[Layoutmotorer](/no/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Velger motoren i selve grafen. Den går foran motoren programmet ber om. Et ukjent navn er en
feil.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
