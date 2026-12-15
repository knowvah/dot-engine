<!-- SPDX-License-Identifier: EPL-2.0 -->

# Component map: touched components

```plantuml
@startuml
package "src/common" {
  [splines-path-shared.ts\nconcSlope] as CS #LightYellow
  [libm-atan2.ts\nlibmAtan2] as LM #LightYellow
  [splines-path-begin/end.ts] as BE
}
package "src/layout/fdp" {
  [ports.ts / tlayout-init.ts] as FDP
}
package "src/layout/dot" {
  [edge-route-chain.ts] as RC
}
package "docs" {
  [known-divergences.md\n+ 23 locales] as KD #LightYellow
}
RC --> BE : routes merged edges
BE --> CS : merge slope
CS --> LM : 4 atan2 calls (new)
FDP --> LM : port angles (since #209)
KD ..> LM : names the modelled sites
@enduml
```

Yellow: changed by this mission.
