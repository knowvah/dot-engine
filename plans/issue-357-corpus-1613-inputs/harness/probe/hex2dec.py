# SPDX-License-Identifier: EPL-2.0
# Issue #357, T2: native GVTS lines print %a hex floats; print them as the
# shortest round-trip decimal, as the port's GVTS lines do, so the two diff.
import sys,re
for l in sys.stdin:
    if not l.startswith('GVTS'): continue
    def conv(v):
        m=re.match(r'^([A-Za-z0-9]+=)?(-?0x[0-9a-fA-Fp.+-]+)$', v)
        if m: return (m.group(1) or '')+repr(float.fromhex(m.group(2)))
        return v
    print(' '.join(conv(v) for v in l.split()))
