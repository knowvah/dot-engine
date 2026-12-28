<!-- SPDX-License-Identifier: EPL-2.0 -->
# From code to pages (proposed)

```plantuml
@startuml
start
:Read features from the C and src/ (T1);
:Match assets to features (T2);
if (Feature has an asset?) then (yes)
  :Adapt and check it;
else (no)
  :Write it from the code;
endif
:Topic pages with facts from the catalog (T5–T11);
:Tests: every feature has an entry,\nevery sample renders;
:Spanish, reviewed (T12);
:Other 22 languages (T13);
stop
@enduml
```
