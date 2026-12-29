---
description: Dibuja un archivo, una base de datos o un componente
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Símbolos: archivos, bases de datos, componentes

Algunas formas representan una cosa, lo que ayuda en los dibujos de software.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Son nodos como cualquier otro: admiten un color, y puedes darles un
[tamaño](./node-size).

## Papel y carpetas {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Una hoja con una esquina doblada, una página con una pestaña a la izquierda y una carpeta
con su pestaña a la derecha.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Datos y programas {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Un cilindro es el signo habitual de una base de datos. El componente es el de UML.
`box3d` es un rectángulo con profundidad.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Aquí un cilindro siempre tiene un contorno. En Graphviz, `peripheries=2` le da un
segundo.
