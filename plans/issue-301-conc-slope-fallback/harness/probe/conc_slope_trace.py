# SPDX-License-Identifier: EPL-2.0
# lldb callbacks for #301: print every conc_slope call and its double return
# (d0). The carried 16.1.2 build has symbols but no debug info, so the return is
# caught by a breakpoint on conc_slope's single `ret`, at entry + 396 on the
# arm64 carried-1612 build.
#
# Code review: RET_OFFSET is added to the PC at the `-n conc_slope` breakpoint.
# On the arm64 carried-1612 build lldb stops at the function's entry there (PC
# minus the symbol's start is 0, measured), so that is entry + 396; where lldb
# skips a prologue it would not be. The callback checks that the instruction
# at that address is the function's only ret and stops with an ERROR line
# otherwise. Revisit if the oracle is rebuilt or run on x86-64: re-derive the
# offset with `disassemble -n conc_slope` (the address of the `ret` minus the
# address `breakpoint set -n conc_slope` reports).
import lldb

RET_OFFSET = 396
made = [False]
calls = [0]


def _ret_addresses(frame, target):
    """Load addresses of the `ret` instructions of the function `frame` is in."""
    insts = frame.GetSymbol().GetInstructions(target)
    return [
        i.GetAddress().GetLoadAddress(target)
        for i in insts
        if i.GetMnemonic(target).startswith("ret")
    ]


def bp(frame, loc, d):
    if not made[0]:
        process = frame.GetThread().GetProcess()
        target = process.GetTarget()
        want = frame.GetPC() + RET_OFFSET
        rets = _ret_addresses(frame, target)
        if rets != [want]:
            print(
                "ERROR: conc_slope's ret is not at breakpoint PC + %d (PC %#x, ret at %s);"
                " re-derive RET_OFFSET with 'disassemble -n conc_slope'"
                % (RET_OFFSET, frame.GetPC(), [hex(a) for a in rets])
            )
            process.Kill()
            return False
        b = target.BreakpointCreateByAddress(want)
        b.SetScriptCallbackFunction("conc_slope_trace.rt")
        made[0] = True
    calls[0] += 1
    print("IN conc_slope call %d" % calls[0])
    return False


def rt(frame, loc, d):
    value = frame.FindRegister("d0").GetValue()
    if value is None:
        print("ERROR: conc_slope call %d: register d0 is not readable" % calls[0])
    else:
        print("RET conc_slope call %d d0=%s" % (calls[0], value))
    return False
