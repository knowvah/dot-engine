# Data flow: from a quarantine line to a survey verdict

```plantuml
@startuml
title How an admitted input reaches a verdict (survey.ts)
participant "enumerate.ts" as EN
participant "corpus-manifest.json" as MF
participant "survey.ts" as SV
participant "native 16.1.2 carried" as N
participant "port (render-one.ts)" as P

EN -> MF : entry, status applicable\n(no MANUAL_QUARANTINE line)
SV -> MF : read applicable ids
SV -> N : dot -Tsvg <input>
alt native writes no well-formed svg (render skip, e.g. 2745)
  N --> SV : exit 1, 0 bytes
  SV -> SV : verdict oracle-error\n(port not scored)
else native renders (e.g. 2762, 2870_3)
  N --> SV : svg
  SV -> P : render
  alt port throws (2870_3, until #300)
    P --> SV : nonzero exit
    SV -> SV : verdict errored
  else port renders
    P --> SV : svg
    SV -> SV : compare: conformant /\nstructural-match / diverged
  end
end
note over SV : other format and engine walks take ids\nfrom the survey's conformant set only
@enduml
```
