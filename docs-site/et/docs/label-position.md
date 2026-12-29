---
description: Pange pealkiri joonise kohale või silt sõlme kõrvale
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kuhu sildid lähevad

Graafi silt on joonise all, klastri silt selle sees üleval ja sõlme silt selle keskel. Neid
kõiki saab nihutada.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Servade siltide kohta vaadake lehte [Servade sildid](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Üles või alla: `t` on üleval, `b` all ja `c` keskel, mis on ainult sõlmedel. Sõlmel on seda
näha siis, kui sõlm on oma tekstist kõrgem.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Klaster võtab selle graafilt üle, kui graaf määrab selle enne.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Vasakule või paremale, graafi ja klastrite siltide jaoks: `l`, `c` või `r`. Sõlmel see ei
tee midagi. Selleks vaadake jaotist [uued read](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Teine silt sõlme või serva **kõrval**. See paigutatakse pärast paigutuse valmimist sinna,
kus on ruumi, seega ei nihuta see midagi. Külge valida ei saa.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Mida teha atribuudiga `xlabel`, kui ruumi ei ole. Vaikimisi joonistatakse see ikkagi, millegi
muu peale. Väärtusega `false` jäetakse see ära ja antakse hoiatus.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Selle nägemiseks muutke `false` väärtuseks `true`.

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/labelloc/),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
