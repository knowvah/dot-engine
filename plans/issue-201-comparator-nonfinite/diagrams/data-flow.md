# Data flow: a number token to a verdict

```plantuml
@startuml
title Numeric comparison after #201
participant "compare.ts\n(svg)" as SVG
participant "compare-xdot.ts" as XD
participant "compare-json.ts" as JS
participant "compare-numeric.ts" as NUM
SVG -> NUM : extractNumbers(points / d / viewBox / transform)
XD -> NUM : extractNumbers(bb / pos / width / height)
XD -> XD : opNumbers(parseXDot op)\n(Infinity / NaN already numeric)
JS -> NUM : extractNumbers(attr strings)
SVG -> NUM : numDelta(a, b)
XD -> NUM : numDelta(a, b)
JS -> NUM : numDelta(a, b)
NUM --> SVG : 0 | Infinity | |a - b|
NUM --> XD : 0 | Infinity | |a - b|
NUM --> JS : 0 | Infinity | |a - b|
note over SVG, JS : delta > tolerance => diff
@enduml
```
