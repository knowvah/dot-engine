# Data flow: a coincident sgd term's NaN, from layout to output

Current behaviour on the head after this mission (C and port agree). Notes
mark where the base port differed.

```plantuml
@startuml
title issue #208: NaN from sgd to the writers
participant "sgdIteration\n(sgd.c:sgd)" as SGD
participant "splineEdgesShifted\n(neatosplines.c:spline_edges)" as SE
participant "computeBBFromPos /\ncomputeSubgraphBB\n(utils.c:compute_bb)" as BB
participant "gvPostprocess\n(postproc.c:translate_drawing)" as PP
participant "writers\n(output.c printdouble %.5g,\nxdot/svg/json)" as W

SGD -> SGD : mag = hypot(0,0) = 0\nr = mu*(0-d)/(2*0) = -inf\nr*dx = nan
note right of SGD : base port: `if (mag === 0) continue`\n(no C counterpart; AD-1)
SGD -> SE : ND_pos = nan for every node the terms reach
SE -> BB : node boxes are nan
BB -> BB : start {INT_MAX,INT_MAX}/{-INT_MAX,-INT_MAX};\nfmin/fmax skip nan, so bb stays there
note right of BB : base port: ±Infinity start, Math.min\nspreads nan, then zero-box fallback (AD-2)
BB -> PP : bb = {INT_MAX, -INT_MAX}
PP -> W : translate by LL: bb = 0,0,-4294967294,-4294967294;\npos stays nan
W -> W : plain: %.5g prints nan, -5.9652e+07\n(base port printG5: "NaN"; AD-3)
@enduml
```
