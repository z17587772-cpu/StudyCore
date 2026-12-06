import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { demoQuestions } from "./demoQuestions";
import {
  StudyCoreDatabase,
  getLearningSummary,
  recordAttempt,
  seedQuestions,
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
      resolved: false,
    });
    expect(await getLearningSummary(target)).toEqual({
      attempts: 2,
      mistakes: 1,
      correct: 0,
    });
  });

  it("marks a mistake resolved after a later correct answer", async () => {
    const target = makeDatabase();
    await recordAttempt(target, "chem-001", ["A"], false, 100);
    await recordAttempt(target, "chem-001", ["B"], true, 300);

    expect(await target.mistakes.get("chem-001")).toMatchObject({
      wrongCount: 1,
      resolved: true,
      lastCorrectAt: 300,
    });
    expect(await getLearningSummary(target)).toEqual({
      attempts: 2,
      mistakes: 0,
      correct: 1,
    });
  });
});
