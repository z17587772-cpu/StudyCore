import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it, vi } from "vitest";
import { demoQuestions } from "./demoQuestions";
import {
  StudyCoreDatabase,
  clearLearningRecords,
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
      resolved: 0,
    });
    expect(await getLearningSummary(target)).toEqual({
      attempts: 2,
      mistakes: 1,
      correct: 0,
    });
  });

  it("rolls back an attempt when the mistake write fails", async () => {
    const target = makeDatabase();
    await recordAttempt(target, "phy-001", ["A"], false, 100);

    const mistakeWrite = vi
      .spyOn(target.mistakes, "put")
      .mockRejectedValue(new Error("injected mistake write failure"));

    await expect(recordAttempt(target, "phy-001", ["B"], false, 200)).rejects.toThrow(
      "injected mistake write failure",
    );
    mistakeWrite.mockRestore();

    expect(await target.attempts.count()).toBe(1);
    expect(await target.mistakes.get("phy-001")).toMatchObject({
      wrongCount: 1,
      lastWrongAt: 100,
      resolved: 0,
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
  it("clears attempts and mistakes together while preserving questions and study tasks", async () => {
    const target = makeDatabase();
    await seedQuestions(target, demoQuestions);
    await recordAttempt(target, "phy-001", ["A"], false, 100);
    await recordAttempt(target, "chem-001", ["B"], true, 200);
    await target.studyTasks.add({ id: "task-keep", title: "保留的学习任务", subject: "物理", completed: false, updatedAt: 100 });

    await clearLearningRecords(target);

    expect(await target.attempts.count()).toBe(0);
    expect(await target.mistakes.count()).toBe(0);
    expect(await target.questions.count()).toBe(demoQuestions.length);
    expect(await target.studyTasks.count()).toBe(1);
    expect(await getLearningSummary(target)).toEqual({ attempts: 0, mistakes: 0, correct: 0 });
  });

  it("upgrades a populated v1 database to v2 without losing existing records", async () => {
    const name = `StudyCore-v1-migration-${crypto.randomUUID()}`;
    const legacy = new Dexie(name);
    legacy.version(1).stores({
      questions: "id, subject, chapter, type, difficulty",
      attempts: "++id, questionId, answeredAt, isCorrect",
      mistakes: "questionId, resolved, lastWrongAt",
      studyTasks: "id, subject, updatedAt",
      syncQueue: "++id, entityType, entityId, createdAt, &idempotencyKey",
    });
    await legacy.open();
    await legacy.table("questions").add(demoQuestions[0]);
    await legacy.table("attempts").add({ questionId: "phy-001", selectedAnswer: ["A"], isCorrect: 0, answeredAt: 123 });
    await legacy.table("mistakes").add({ questionId: "phy-001", wrongCount: 1, lastWrongAt: 123, resolved: 0 });
    await legacy.table("studyTasks").add({ id: "task-1", title: "复习力学", subject: "物理", completed: false, updatedAt: 123 });
    await legacy.table("syncQueue").add({ entityType: "attempt", entityId: "phy-001", operation: "upsert", createdAt: 123, idempotencyKey: "legacy-op-1" });
    legacy.close();

    const upgraded = new StudyCoreDatabase(name);
    databases.push(upgraded);
    await upgraded.open();
    expect(upgraded.verno).toBe(2);
    expect(await upgraded.questions.get("phy-001")).toMatchObject({ title: demoQuestions[0].title });
    expect((await upgraded.questions.get("phy-001"))?.knowledgePointIds).toBeUndefined();
    expect(await upgraded.attempts.count()).toBe(1);
    expect(await upgraded.mistakes.count()).toBe(1);
    expect(await upgraded.studyTasks.count()).toBe(1);
    expect(await upgraded.syncQueue.count()).toBe(1);
    expect(await upgraded.knowledgeNodes.count()).toBe(0);
  });

});
