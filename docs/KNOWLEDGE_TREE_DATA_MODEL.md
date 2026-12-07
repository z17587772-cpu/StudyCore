# Knowledge tree data model — M3-01

## Goals
Provide stable, offline-first links from questions to a hierarchical subject/chapter/knowledge-point structure. Display titles are mutable labels; IDs are stable identifiers.

## Records
- `KnowledgeNodeRecord`: `id`, `subject`, `kind` (`chapter` or `knowledge_point`), `title`, optional `parentId`, `sortOrder`, optional `description`, `createdAt`, `updatedAt`.
- Chapter nodes are roots. Knowledge-point nodes must have a parent. Parents and children must belong to the same subject.
- `Question.knowledgePointIds` is optional during migration and supports many-to-many links. Existing questions remain valid without a classification.

## Dexie schema
- Keep v1 declared as the compatibility baseline.
- v2 adds `knowledgeNodes` and a multi-entry `*knowledgePointIds` index on questions.
- Existing v1 questions are not rewritten; the new optional field is absent until classified.
- Existing attempts, mistakes, study tasks, and sync queue stores are retained.

## Repository invariants
- IDs are stable and never generated from titles.
- Reject missing parents, cross-subject parentage, chapter nodes with parents, knowledge points without parents, and cycles.
- Questions may link only to knowledge-point nodes from their own subject; duplicate IDs are normalized.
- Deletion is restricted to unused leaves, preventing orphaned child nodes and question references.
- Tree results are sorted by `sortOrder`, then title.

## Scope boundary
This stage is local IndexedDB only. It does not create Supabase resources, enable cloud sync, or send telemetry. Free-text `Question.chapter` remains for backward compatibility until a separately reviewed content migration is planned.

## Official references
- [Dexie version upgrades](https://dexie.org/docs/Version/Version)
- [Dexie schema and multi-entry indexes](https://dexie.org/docs/API-Reference)
