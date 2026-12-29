---
description: Coloca las partes de un grafo que no es conexo
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Colocar partes separadas

Un grafo puede tener partes que ninguna arista conecta. dot las coloca una junto a otra.
Los demás motores calculan el diseño de cada parte por separado y después las juntan.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Con `true`, dot también junta las partes de esta manera. Un número es el espacio alrededor
de cada parte, en puntos, y además activa esta colocación.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Cómo se juntan las partes. En dot también activa esta colocación.

- **`node`** encaja las formas de las partes unas en otras.
- **`clust`** además mantiene enteros los clústeres.
- **`graph`** trata cada parte como un rectángulo.
- **`array`** coloca las partes en una tabla.

Escribe `"node"` y `"graph"` entre comillas, porque estas dos son palabras clave.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Después de `array_` puedes escribir letras y luego un número:

| Signo | Significado |
|---|---|
| un número | Esa cantidad de columnas, o de filas con `c` |
| `c` | Rellena la tabla columna por columna |
| `t`, `b` | Alinea en la parte superior o inferior de una fila |
| `l`, `r` | Alinea a la izquierda o a la derecha de una columna |
| `u` | Usa el orden de `sortv` |
| `i` | Conserva el orden de la entrada |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

El lugar en la tabla, para `packmode=array_u`. Los números menores van primero. En osage,
escríbelo en los nodos y clústeres.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attr-types/packMode/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
