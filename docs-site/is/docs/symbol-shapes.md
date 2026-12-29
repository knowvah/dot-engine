---
description: Teiknaðu skrá, gagnagrunn eða íhlut
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tákn: skrár, gagnagrunnar, íhlutir

Sum form standa fyrir hlut, sem hjálpar í teikningum af hugbúnaði.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Þau eru hnútar eins og allir aðrir: þau taka lit og þú getur gefið þeim
[stærð](./node-size).

## Pappír og möppur {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Blað með brotnu horni, síða með flipa vinstra megin og mappa með flipann hægra megin.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Gögn og forrit {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Sívalningur er venjulega táknið fyrir gagnagrunn. Íhluturinn er sá úr UML. `box3d` er
kassi með dýpt.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Sívalningur hefur hér alltaf eina útlínu. Í Graphviz gefur `peripheries=2` honum aðra.
