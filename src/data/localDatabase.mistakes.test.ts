import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { demoQuestions } from "./demoQuestions";
import {
  StudyCoreDatabase,
  getLearningSummary,
  recordAttempt,
  seedQuestions,
  setMistakeResolved,
  setMistakeReflection,
  getUnresolvedMistakes,
} from "./localDatabase";

const databases: StudyCoreDatabase[] = [];
function makeDatabase() {
  const target = new StudyCoreDatabase(`StudyCore-test-${crypto.randomUUID()}`);
  databases.push(target);
  return target;
}

afterEach(async () => {
  await Promise.all(databases.splice(0).map(async target => {
    target.close();
    await target.delete();
  }));
});

describe("StudyCore local mistake review", () => {
  it("requires explicit learner confirmation to resolve a mistake and allows reopening it", async () => {
    const target = makeDatabase();
    await seedQuestions(target, demoQuestions);
    await recordAttempt(target, "phy-001", ["A"], false, 100);

    expect(await setMistakeResolved(target, "phy-001", true, 500)).toBe(true);
    expect(await target.mistakes.get("phy-001")).toMatchObject({
      resolved: 1,
      resolvedAt: 500,
      wrongCount: 1,
    });
    expect(await getLearningSummary(target)).toMatchObject({ mistakes: 0 });

    expect(await setMistakeResolved(target, "phy-001", false, 600)).toBe(true);
    expect(await target.mistakes.get("phy-001")).toMatchObject({ resolved: 0 });
    expect(await getLearningSummary(target)).toMatchObject({ mistakes: 1 });
  });

  it("persists reflection notes and keeps them after another wrong attempt", async () => {
    const target = makeDatabase();
    await seedQuestions(target, demoQuestions);
    await recordAttempt(target, "phy-001", ["A"], false, 100);
    expect(await setMistakeReflection(target, "phy-001", "漏看了合力方向，先画受力图。")).toBe(true);
    await recordAttempt(target, "phy-001", ["C"], false, 200);
    expect(await target.mistakes.get("phy-001")).toMatchObject({
      wrongCount: 2,
      reflection: "漏看了合力方向，先画受力图。",
      resolved: 0,
    });
  });

  it("returns false when saving reflection without a mistake record", async () => {
    const target = makeDatabase();
    expect(await setMistakeReflection(target, "missing", "note")).toBe(false);
  });

  it("returns false when resolving a question without a mistake record", async () => {
    const target = makeDatabase();
    expect(await setMistakeResolved(target, "missing", true, 500)).toBe(false);
  });

  it("lists unresolved mistakes newest first and includes their question", async () => {
    const target = makeDatabase();
    await seedQuestions(target, demoQuestions);
    await recordAttempt(target, "phy-001", ["A"], false, 100);
    await recordAttempt(target, "chem-001", ["A"], false, 200);

    const items = await getUnresolvedMistakes(target);
    expect(items.map(item => item.mistake.questionId)).toEqual(["chem-001", "phy-001"]);
    expect(items[0].question?.subject).toBe("化学");
  });
});
