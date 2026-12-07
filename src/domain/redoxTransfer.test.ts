import { describe, expect, it } from "vitest";
import { calculateElectronLedger } from "./redoxTransfer";
describe("redox electron ledger", () => {
  it("balances five Fe2+ ions donating one electron each with Mn7+ accepting five", () => {
    expect(calculateElectronLedger()).toEqual({ electronsLost: 5, electronsGained: 5, isBalanced: true });
  });
  it("detects an electron mismatch", () => {
    expect(calculateElectronLedger(4).isBalanced).toBe(false);
  });
  it("rejects negative or non-finite counts", () => {
    expect(() => calculateElectronLedger(-1)).toThrow(RangeError);
    expect(() => calculateElectronLedger(Number.NaN)).toThrow(RangeError);
  });
});
