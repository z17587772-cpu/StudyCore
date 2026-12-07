import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { demoQuestions } from "./demoQuestions";
import { StudyCoreDatabase } from "./localDatabase";
import {
  createKnowledgeNode,
  deleteKnowledgeNode,
  getKnowledgeTree,
  getQuestionsByKnowledgePoint,
  getQuestionsBySubject,
  linkQuestionKnowledgePoints,
  setQuestionKnowledgePointLink,
  updateKnowledgeNode,
} from "./knowledgeTreeRepository";
import type { KnowledgeNodeRecord } from "../domain/knowledgeTree";
const databases: StudyCoreDatabase[] = [];
function makeDatabase() {
  const target = new StudyCoreDatabase(`StudyCore-knowledge-test-${crypto.randomUUID()}`);
  databases.push(target);
  return target;
}
function node(overrides: Partial<KnowledgeNodeRecord> = {}): KnowledgeNodeRecord {
  return {
    id: `node-${crypto.randomUUID()}`, subject: "物理", kind: "chapter", title: "力学",
    sortOrder: 0, createdAt: 1, updatedAt: 1, ...overrides,
  };
}
afterEach(async () => {
  await Promise.all(databases.splice(0).map(async target => {
    target.close();
    await target.delete();
  }));
});
describe("knowledge tree repository", () => {
  it("builds a stable sorted chapter tree with nested knowledge points", async () => {
    const target = makeDatabase();
    const chapter = node({ id: "chapter-force", title: "力学", sortOrder: 1 });
    const laterChapter = node({ id: "chapter-motion", title: "运动学", sortOrder: 2 });
    const equilibrium = node({ id: "kp-equilibrium", kind: "knowledge_point", title: "共点力平衡", parentId: chapter.id, sortOrder: 2 });
    const resultant = node({ id: "kp-resultant", kind: "knowledge_point", title: "力的合成", parentId: chapter.id, sortOrder: 1 });
    await createKnowledgeNode(target, chapter);
    await createKnowledgeNode(target, laterChapter);
    await createKnowledgeNode(target, equilibrium);
    await createKnowledgeNode(target, resultant);
    const tree = await getKnowledgeTree(target, "物理");
    expect(tree.map(item => item.title)).toEqual(["力学", "运动学"]);
    expect(tree[0].children.map(item => item.title)).toEqual(["力的合成", "共点力平衡"]);
  });
  it("rejects missing parents and cross-subject parent relationships", async () => {
    const target = makeDatabase();
    await createKnowledgeNode(target, node({ id: "math-chapter", subject: "数学", title: "函数" }));
    await expect(createKnowledgeNode(target, node({
      id: "physics-point", kind: "knowledge_point", title: "函数单调性", parentId: "math-chapter",
    }))).rejects.toThrow("same subject");
    await expect(createKnowledgeNode(target, node({
      id: "orphan", kind: "knowledge_point", title: "孤立知识点", parentId: "missing",
    }))).rejects.toThrow("not found");
  });
  it("requires knowledge points to be direct children of chapters on create and update", async () => {
    const target = makeDatabase();
    await createKnowledgeNode(target, node({ id: "chapter", title: "力学" }));
    await createKnowledgeNode(target, node({ id: "point-a", kind: "knowledge_point", title: "A", parentId: "chapter" }));
    await createKnowledgeNode(target, node({ id: "point-b", kind: "knowledge_point", title: "B", parentId: "chapter" }));
    await expect(createKnowledgeNode(target, node({
      id: "point-c", kind: "knowledge_point", title: "C", parentId: "point-a",
    }))).rejects.toThrow("direct children of chapter");
    await expect(updateKnowledgeNode(target, "point-a", { parentId: "point-b" }))
      .rejects.toThrow("direct children of chapter");
    expect((await target.knowledgeNodes.get("point-a"))?.parentId).toBe("chapter");
  });
  it("rejects stored knowledge points nested below another knowledge point", async () => {
    const target = makeDatabase();
    await target.knowledgeNodes.bulkAdd([
      node({ id: "chapter", title: "力学" }),
      node({ id: "point-a", kind: "knowledge_point", title: "A", parentId: "chapter" }),
      node({ id: "point-b", kind: "knowledge_point", title: "B", parentId: "point-a" }),
    ]);
    await expect(getKnowledgeTree(target, "物理")).rejects.toThrow("parent must be a chapter");
  });
  it("rejects malformed stored trees containing a detached parent cycle", async () => {
    const target = makeDatabase();
    await target.knowledgeNodes.bulkAdd([
      node({ id: "chapter", title: "力学" }),
      node({ id: "point-a", kind: "knowledge_point", title: "A", parentId: "point-b" }),
      node({ id: "point-b", kind: "knowledge_point", title: "B", parentId: "point-a" }),
    ]);
    await expect(getKnowledgeTree(target, "物理")).rejects.toThrow("parent must be a chapter");
  });
  it("links questions to multiple same-subject knowledge points and queries the multi-entry index", async () => {
    const target = makeDatabase();
    await target.questions.add(demoQuestions[0]);
    await createKnowledgeNode(target, node({ id: "chapter", title: "力学" }));
    await createKnowledgeNode(target, node({ id: "kp-force", kind: "knowledge_point", title: "力的合成", parentId: "chapter" }));
    await createKnowledgeNode(target, node({ id: "kp-balance", kind: "knowledge_point", title: "共点力平衡", parentId: "chapter" }));
    expect(await linkQuestionKnowledgePoints(target, "phy-001", ["kp-force", "kp-balance", "kp-force"])).toBe(true);
    expect((await target.questions.get("phy-001"))?.knowledgePointIds).toEqual(["kp-force", "kp-balance"]);
    expect((await getQuestionsByKnowledgePoint(target, "kp-balance")).map(question => question.id)).toEqual(["phy-001"]);
  });
  it("rejects chapter links and cross-subject question links", async () => {
    const target = makeDatabase();
    await target.questions.add(demoQuestions[0]);
    await createKnowledgeNode(target, node({ id: "chapter", title: "力学" }));
    await createKnowledgeNode(target, node({ id: "math-chapter", subject: "数学", title: "函数" }));
    await createKnowledgeNode(target, node({ id: "math-point", subject: "数学", kind: "knowledge_point", title: "函数", parentId: "math-chapter" }));
    await expect(linkQuestionKnowledgePoints(target, "phy-001", ["chapter"])).rejects.toThrow("chapter roots");
    await expect(linkQuestionKnowledgePoints(target, "phy-001", ["math-point"])).rejects.toThrow("same subject");
  });
  it("protects nodes that have children or linked questions from deletion", async () => {
    const target = makeDatabase();
    await target.questions.add(demoQuestions[0]);
    await createKnowledgeNode(target, node({ id: "chapter", title: "力学" }));
    await createKnowledgeNode(target, node({ id: "point", kind: "knowledge_point", title: "合力", parentId: "chapter" }));
    expect(await deleteKnowledgeNode(target, "chapter")).toBe(false);
    await linkQuestionKnowledgePoints(target, "phy-001", ["point"]);
    expect(await deleteKnowledgeNode(target, "point")).toBe(false);
    expect(await deleteKnowledgeNode(target, "missing")).toBe(false);
  });
  it("deletes an unused knowledge-point leaf", async () => {
    const target = makeDatabase();
    await createKnowledgeNode(target, node({ id: "chapter", title: "力学" }));
    await createKnowledgeNode(target, node({ id: "point", kind: "knowledge_point", title: "合力", parentId: "chapter" }));
    expect(await deleteKnowledgeNode(target, "point")).toBe(true);
    expect(await target.knowledgeNodes.get("point")).toBeUndefined();
  });
  it("preserves concurrent links to different knowledge points", async () => {
    const target = makeDatabase();
    await target.questions.add(demoQuestions[0]);
    await createKnowledgeNode(target, node({ id: "chapter", title: "力学" }));
    await createKnowledgeNode(target, node({ id: "kp-force", kind: "knowledge_point", title: "力的合成", parentId: "chapter" }));
    await createKnowledgeNode(target, node({ id: "kp-balance", kind: "knowledge_point", title: "共点力平衡", parentId: "chapter" }));

    await Promise.all([
      setQuestionKnowledgePointLink(target, "phy-001", "kp-force", true),
      setQuestionKnowledgePointLink(target, "phy-001", "kp-balance", true),
    ]);

    const saved = await target.questions.get("phy-001");
    expect(saved?.knowledgePointIds).toHaveLength(2);
    expect(saved?.knowledgePointIds).toEqual(expect.arrayContaining(["kp-force", "kp-balance"]));
    await setQuestionKnowledgePointLink(target, "phy-001", "kp-force", false);
    expect((await target.questions.get("phy-001"))?.knowledgePointIds).toEqual(["kp-balance"]);
  });
  it("returns only questions belonging to the selected subject", async () => {
    const target = makeDatabase();
    await target.questions.bulkAdd(demoQuestions);
    const physics = await getQuestionsBySubject(target, "物理");
    expect(physics.map(question => question.id)).toEqual(["phy-001"]);
    expect(await getQuestionsBySubject(target, "化学")).toHaveLength(1);
  });
});
