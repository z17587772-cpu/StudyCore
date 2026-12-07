import type { Question, Subject } from "../domain/question";
import type { KnowledgeNodeRecord, KnowledgeTreeNode } from "../domain/knowledgeTree";
import type { StudyCoreDatabase } from "./localDatabase";
type NodePatch = Partial<Pick<KnowledgeNodeRecord, "title" | "parentId" | "sortOrder" | "description">>;
function validateNodeShape(node: KnowledgeNodeRecord): void {
  if (!node.id.trim()) throw new TypeError("Knowledge node ID is required.");
  if (!node.title.trim()) throw new TypeError("Knowledge node title is required.");
  if (!Number.isFinite(node.sortOrder)) throw new TypeError("Knowledge node sortOrder must be finite.");
  if (node.kind === "chapter" && node.parentId) throw new TypeError("Chapter nodes must be roots.");
  if (node.kind === "knowledge_point" && !node.parentId) throw new TypeError("Knowledge points require a parent node.");
}
async function assertParentIsValid(
  target: StudyCoreDatabase,
  node: Pick<KnowledgeNodeRecord, "id" | "subject" | "kind" | "parentId">,
): Promise<void> {
  if (!node.parentId) return;
  if (node.parentId === node.id) throw new TypeError("A knowledge node cannot be its own parent.");
  const parent = await target.knowledgeNodes.get(node.parentId);
  if (!parent) throw new RangeError(`Parent knowledge node not found: ${node.parentId}`);
  if (parent.subject !== node.subject) throw new TypeError("Parent and child must belong to the same subject.");
  if (node.kind === "knowledge_point" && parent.kind !== "chapter") {
    throw new TypeError("Knowledge points must be direct children of chapter nodes.");
  }
}
async function assertNoParentCycle(target: StudyCoreDatabase, nodeId: string, parentId?: string): Promise<void> {
  const visited = new Set([nodeId]);
  let cursor = parentId;
  while (cursor) {
    if (visited.has(cursor)) throw new TypeError("Knowledge tree cannot contain a parent cycle.");
    visited.add(cursor);
    const parent = await target.knowledgeNodes.get(cursor);
    if (!parent) throw new RangeError(`Parent knowledge node not found: ${cursor}`);
    cursor = parent.parentId;
  }
}
function compareNodes(a: KnowledgeTreeNode, b: KnowledgeTreeNode): number {
  return a.sortOrder - b.sortOrder || a.title.localeCompare(b.title, "zh-CN");
}
/** Create a chapter root or a knowledge point below an existing same-subject node. */
export async function createKnowledgeNode(
  target: StudyCoreDatabase,
  node: KnowledgeNodeRecord,
): Promise<void> {
  validateNodeShape(node);
  await target.transaction("rw", target.knowledgeNodes, async () => {
    await assertParentIsValid(target, node);
    await target.knowledgeNodes.add({ ...node, title: node.title.trim() });
  });
}
/** Update editable fields while preserving the stable ID, subject, and node kind. */
export async function updateKnowledgeNode(
  target: StudyCoreDatabase,
  nodeId: string,
  patch: NodePatch,
): Promise<boolean> {
  return target.transaction("rw", target.knowledgeNodes, async () => {
    const previous = await target.knowledgeNodes.get(nodeId);
    if (!previous) return false;
    const next: KnowledgeNodeRecord = { ...previous, ...patch, id: previous.id, subject: previous.subject, kind: previous.kind, updatedAt: Date.now() };
    validateNodeShape(next);
    await assertParentIsValid(target, next);
    await assertNoParentCycle(target, nodeId, next.parentId);
    await target.knowledgeNodes.put({ ...next, title: next.title.trim() });
    return true;
  });
}
/**
 * Delete only an unused leaf. This prevents accidental loss of descendants
 * or question-to-knowledge-point links.
 */
export async function deleteKnowledgeNode(target: StudyCoreDatabase, nodeId: string): Promise<boolean> {
  return target.transaction("rw", target.knowledgeNodes, target.questions, async () => {
    const node = await target.knowledgeNodes.get(nodeId);
    if (!node) return false;
    const [children, linkedQuestions] = await Promise.all([
      target.knowledgeNodes.where("parentId").equals(nodeId).count(),
      target.questions.where("knowledgePointIds").equals(nodeId).count(),
    ]);
    if (children > 0 || linkedQuestions > 0) return false;
    await target.knowledgeNodes.delete(nodeId);
    return true;
  });
}
/** Return a stable, sorted chapter/knowledge-point tree for one subject. */
export async function getKnowledgeTree(
  target: StudyCoreDatabase,
  subject: Subject,
): Promise<KnowledgeTreeNode[]> {
  const records = await target.knowledgeNodes.where("subject").equals(subject).toArray();
  const nodes = new Map(records.map(record => [record.id, { ...record, children: [] as KnowledgeTreeNode[] }]));
  const roots: KnowledgeTreeNode[] = [];
  for (const node of nodes.values()) {
    if (node.kind === "chapter") {
      if (node.parentId) throw new TypeError(`Chapter node cannot have a parent: ${node.id}`);
      roots.push(node);
      continue;
    }
    if (!node.parentId) throw new TypeError(`Knowledge point is missing a parent: ${node.id}`);
    const parent = nodes.get(node.parentId);
    if (!parent) throw new RangeError(`Knowledge node has a missing or cross-subject parent: ${node.id}`);
    if (parent.kind !== "chapter") throw new TypeError(`Knowledge point parent must be a chapter: ${node.id}`);
    parent.children.push(node);
  }
  const visited = new Set<string>();
  function sortAndValidate(node: KnowledgeTreeNode, ancestors: Set<string>): void {
    if (ancestors.has(node.id)) throw new TypeError("Knowledge tree cannot contain a parent cycle.");
    if (visited.has(node.id)) throw new TypeError("Knowledge node is referenced more than once.");
    visited.add(node.id);
    node.children.sort(compareNodes);
    const nextAncestors = new Set(ancestors).add(node.id);
    node.children.forEach(child => sortAndValidate(child, nextAncestors));
  }
  roots.sort(compareNodes);
  roots.forEach(root => sortAndValidate(root, new Set()));
  if (visited.size !== records.length) throw new TypeError("Knowledge tree contains unreachable nodes or a cycle.");
  return roots;
}
/** Link one question to multiple same-subject knowledge points atomically. */
export async function linkQuestionKnowledgePoints(
  target: StudyCoreDatabase,
  questionId: string,
  knowledgePointIds: string[],
): Promise<boolean> {
  return target.transaction("rw", target.questions, target.knowledgeNodes, async () => {
    const question = await target.questions.get(questionId);
    if (!question) return false;
    const uniqueIds = [...new Set(knowledgePointIds)];
    const nodes = await Promise.all(uniqueIds.map(id => target.knowledgeNodes.get(id)));
    for (const node of nodes) {
      if (!node) throw new RangeError("One or more knowledge points do not exist.");
      if (node.kind !== "knowledge_point") throw new TypeError("Questions can only link to knowledge-point nodes, not chapter roots.");
      if (node.subject !== question.subject) throw new TypeError("Question and knowledge point must belong to the same subject.");
    }
    await target.questions.update(questionId, { knowledgePointIds: uniqueIds });
    return true;
  });
}
/** Find questions through Dexie's multi-entry knowledgePointIds index. */
export async function getQuestionsByKnowledgePoint(
  target: StudyCoreDatabase,
  knowledgePointId: string,
): Promise<Question[]> {
  return target.questions.where("knowledgePointIds").equals(knowledgePointId).toArray();
}


/** Atomically add or remove one knowledge-point link without overwriting concurrent links. */
export async function setQuestionKnowledgePointLink(
  target: StudyCoreDatabase,
  questionId: string,
  knowledgePointId: string,
  linked: boolean,
): Promise<string[] | null> {
  return target.transaction("rw", target.questions, target.knowledgeNodes, async () => {
    const question = await target.questions.get(questionId);
    if (!question) return null;
    const node = await target.knowledgeNodes.get(knowledgePointId);
    if (!node) throw new RangeError("Knowledge point does not exist.");
    if (node.kind !== "knowledge_point") throw new TypeError("Questions can only link to knowledge-point nodes, not chapter roots.");
    if (node.subject !== question.subject) throw new TypeError("Question and knowledge point must belong to the same subject.");
    const nextIds = new Set(question.knowledgePointIds ?? []);
    if (linked) nextIds.add(knowledgePointId);
    else nextIds.delete(knowledgePointId);
    const result = [...nextIds];
    await target.questions.update(questionId, { knowledgePointIds: result });
    return result;
  });
}

/** Return local questions for one subject through the repository boundary. */
export async function getQuestionsBySubject(
  target: StudyCoreDatabase,
  subject: Subject,
): Promise<Question[]> {
  return target.questions.where("subject").equals(subject).toArray();
}
