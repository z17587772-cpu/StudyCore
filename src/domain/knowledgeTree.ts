import type { Subject } from "./question";
export type KnowledgeNodeKind = "chapter" | "knowledge_point";
export interface KnowledgeNodeRecord {
  /** Stable identifier; never derived from the display title. */
  id: string;
  subject: Subject;
  kind: KnowledgeNodeKind;
  title: string;
  /** Chapters are roots; knowledge points must have a parent. */
  parentId?: string;
  sortOrder: number;
  description?: string;
  createdAt: number;
  updatedAt: number;
}
export interface KnowledgeTreeNode extends KnowledgeNodeRecord {
  children: KnowledgeTreeNode[];
}
