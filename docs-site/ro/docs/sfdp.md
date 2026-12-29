---
description: Desenați mii de noduri
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: grafuri mari

sfdp funcționează ca fdp, dar desenează mai întâi un graf mai simplu și apoi completează
restul. Aceasta îl face rapid. Omite chenarele clusterelor.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Pentru grafuri mari, folosiți noduri mici, precum [`point`](./shapes#point), și fără etichete.
Diferențe mici în numere pot roti sau oglindi desenul, așa că poate arăta diferit de cel al
lui Graphviz.

[`K`](./fdp#k), lungimea muchiilor, funcționează și aici.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Cât de puternic se resping nodurile aflate departe unele de altele. Un număr mai mare face
desenul mai puțin lat.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Mută nodurile încă o dată la sfârșit, astfel încât să fie răspândite mai uniform. Valorile
sunt moduri diferite de a face asta; încercați să vedeți care arată cel mai bine.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Pune nodurile care atârnă de un centru într-un cerc uniform în jurul lui.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Rotește desenul terminat, în grade, în sens invers acelor de ceasornic. Textul rămâne drept.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Cât de exact adună forțele dintre nodurile aflate departe unele de altele. `fast` este mai
rapid și mai puțin exact, `none` ia în calcul fiecare pereche și este lent.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Câte grafuri mai simple desenează mai întâi, cel mult. Cu puține, este mai lent.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Pentru etichetele de muchii pe care le desenați ca noduri. Un nod contează ca etichetă dacă
numele lui începe cu `|edgelabel|`. Cu `3` sau `4`, ajunge la mijlocul dintre cele două
noduri între care se află. `1` și `2` doar îl trag într-acolo și adesea nu fac nimic.

Nu folosiți `1` sau `3` împreună cu `overlap=prism`: dot-engine se oprește atunci cu o eroare,
iar Graphviz se blochează.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Citiți mai multe

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
