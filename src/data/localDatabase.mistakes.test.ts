import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { demoQuestions } from "./demoQuestions";
import {
  StudyCoreDatabase,
  getLearningSummary,
  recordAttempt,
  seedQuestions,
  setMistakeResolved,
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

describe("StudyCore local database", () => {
  it("seeds demo questions idempotently without overwriting existing rows", async () => {
    const target = makeDatabase();
    await seedQuestions(target, demoQuestions);
    await target.questions.update("phy-001", { title: "用户修改后的标题" });
    await seedQuestions(target, demoQuestions);

    expect(await target.questions.count()).toBe(demoQuestions.length);
    expect((await target.questions.get("phy-001"))?.title).toBe("用户修改后的标题");
  });

  it("stores attempts and creates an unresolved mistake after a wrong answer", async () => {
    const target = makeDatabase();
    await recordAttempt(target, "phy-001", ["A"], false, 100);
    await recordAttempt(target, "phy-001", ["C"], false, 200);

    expect(await target.attempts.count()).toBe(2);
    expect(await target.mistakes.get("phy-001")).toMatchObject({
      wrongCount: 2,
      lastWrongAt: 200,
      resolved: 0,
    });
    expect(await getLearningSummary(target)).toEqual({
      attempts: 2,
      mistakes: 1,
      correct: 0,
    });
  });

  it("keeps a mistake in review after one later correct answer", async () => {
    const target = makeDatabase();
    await recordAttempt(target, "chem-001", ["A"], false, 100);
    await recordAttempt(target, "chem-001", ["B"], true, 300);

    expect(await target.mistakes.get("chem-001")).toMatchObject({
      wrongCount: 1,
      resolved: 0,
      lastCorrectAt: 300,
    });
    expect(await getLearningSummary(target)).toEqual({
      attempts: 2,
      mistakes: 1,
      correct: 1,
    });
  });
});
