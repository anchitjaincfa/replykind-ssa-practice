import { describe, expect, it } from "vitest";
import { evaluateRoute, type Role } from "../../src/engine/rules";
import { canSimulateFiling, PRACTICE_ACKNOWLEDGEMENT } from "../../src/engine/tripwire";

describe("evaluateRoute", () => {
  it("keeps an on-time recipient practice route normal", () => {
    expect(evaluateRoute({ role: "recipient", late: false, withholding: false, actions: ["evidence"] })).toEqual({
      level: "normal",
      reasons: [],
      signer: "recipient",
    });
  });

  it.each([
    [true, false, "stated response date has passed"],
    [false, true, "withheld or reduced"],
  ] as const)("routes urgent facts out (late=%s, withholding=%s)", (late, withholding, phrase) => {
    const result = evaluateRoute({ role: "representative", late, withholding, actions: ["review"] });
    expect(result.level).toBe("route-out");
    expect(result.signer).toBe("representative");
    expect(result.reasons.join(" ")).toContain(phrase);
  });

  it("requires a proper signer when the user is only helping", () => {
    const result = evaluateRoute({ role: "helper", late: false, withholding: false, actions: ["time"] });
    expect(result.level).toBe("attention");
    expect(result.signer).toBe("recipient-or-recognized-representative");
    expect(result.reasons).toHaveLength(1);
  });

  it.each<Role>(["recipient", "representative", "helper"])("preserves escalation for %s", (role) => {
    expect(evaluateRoute({ role, late: true, withholding: true, actions: ["payment"] }).level).toBe("route-out");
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
