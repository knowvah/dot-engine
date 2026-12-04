# Probes for #349 (`lib/pack/ccomps.c:cccomps` component order)

Two inputs on which the port's pack order differs from native's, with both
outputs as captured on 2026-12-02 (port = base `c00c50a2`).

| input | what it shows |
|---|---|
| `cccomps-order-tied.dot` | a plain node and a cluster of the same size: the tie is broken by component order |
| `cccomps-order-array-u.dot` | `packmode=array_u` places the components in the order they are numbered, so the numbering is the drawing |

`<name>.native.plain` is native 16.1.2 carried's stdout; native 16.1.1 carried
writes the same bytes, so this is not a 16.1.2 change:

```
GVBINDIR=/tmp/ghl1612-carried \
  ~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot -Tplain <name>.dot
```

`<name>.port.plain` is the port's stdout, from the repository root:

```
npx tsx test/corpus/render-one-plain.ts "$PWD/plans/issue-298-corpus-1612-inputs/harness/probes/<name>.dot" dot plain
```

The `.port.plain` files record the defect. They are expected to change when
#349 is fixed: the fix is right when the port's output equals `.native.plain`,
and these files are then out of date.
