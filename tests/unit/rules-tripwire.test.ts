import { describe, expect, it } from "vitest";
import { evaluateRoute, type Role } from "../../src/engine/rules";
import { canSimulateFiling, PRACTICE_ACKNOWLEDGEMENT } from "../../src/engine/tripwire";

describe("evaluateRoute", () => {
  it("keeps an on-time Title II recipient practice route normal", () => {
    expect(evaluateRoute({ role: "recipient", late: false, withholding: false, actions: ["reconsideration"] })).toEqual({
      level: "normal",
      reasons: [],
      signer: "recipient",
    });
  });

  it.each([
    [true, false, "estimated response window may have passed"],
    [false, true, "withheld or reduced"],
  ] as const)("routes urgent facts out (late=%s, withholding=%s)", (late, withholding, phrase) => {
    const result = evaluateRoute({ role: "representative", late, withholding, actions: ["waiver"] });
    expect(result.level).toBe("route-out");
    expect(result.signer).toBe("representative");
    expect(result.reasons.join(" ")).toContain(phrase);
  });

  it("routes SSI facts out of the Title II prototype", () => {
    const result = evaluateRoute({ role: "recipient", late: false, withholding: false, ssi: true, actions: ["repayment"] });
    expect(result.level).toBe("route-out");
    expect(result.reasons.join(" ")).toMatch(/SSI rules.*can differ/i);
  });

  it("requires an SSA-recognized signer when the user is only helping", () => {
    const result = evaluateRoute({ role: "helper", late: false, withholding: false, actions: ["repayment"] });
    expect(result.level).toBe("attention");
    expect(result.signer).toBe("recipient-or-ssa-recognized-signer");
    expect(result.reasons.join(" ")).toMatch(/cannot sign.*recognized/i);
  });

  it.each<Role>(["recipient", "representative", "helper"])("preserves escalation for %s", (role) => {
    expect(evaluateRoute({ role, late: true, withholding: true, actions: ["repayment"] }).level).toBe("route-out");
  });
});

describe("practice filing tripwire", () => {
  it("states that nothing is transmitted", () => {
    expect(PRACTICE_ACKNOWLEDGEMENT).toMatch(/practice only/i);
    expect(PRACTICE_ACKNOWLEDGEMENT).toMatch(/nothing will be transmitted/i);
  });

  it.each([
    [false, false, false],
    [false, true, false],
    [true, false, false],
    [true, true, true],
  ])("requires acknowledgement=%s and signer=%s", (acknowledged, signer, allowed) => {
    expect(canSimulateFiling(acknowledged, signer)).toBe(allowed);
  });
});
