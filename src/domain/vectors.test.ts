import { describe, expect, it } from "vitest";
import { addForces, forceComponents, isInEquilibrium } from "./vectors";
describe("force vector calculations", () => {
  it("converts polar force to Cartesian components", () => {
    expect(forceComponents({ magnitude: 10, angleDegrees: 0 }).x).toBeCloseTo(10);
    expect(forceComponents({ magnitude: 10, angleDegrees: 90 }).y).toBeCloseTo(10);
  });
  it("adds perpendicular forces and calculates the resultant", () => {
    const result = addForces([{ magnitude: 3, angleDegrees: 0 }, { magnitude: 4, angleDegrees: 90 }]);
    expect(result.x).toBeCloseTo(3); expect(result.y).toBeCloseTo(4);
    expect(result.magnitude).toBeCloseTo(5);
    expect(result.angleDegrees).toBeCloseTo((Math.atan2(4, 3) * 180) / Math.PI);
  });
  it("recognizes equal and opposite forces as equilibrium", () => {
    const result = addForces([{ magnitude: 8, angleDegrees: 0 }, { magnitude: 8, angleDegrees: 180 }]);
    expect(result.magnitude).toBeCloseTo(0); expect(isInEquilibrium(result)).toBe(true);
  });
  it("does not call a non-zero resultant equilibrium", () => {
    expect(isInEquilibrium(addForces([{ magnitude: 8, angleDegrees: 0 }, { magnitude: 7, angleDegrees: 180 }]))).toBe(false);
  });
});
