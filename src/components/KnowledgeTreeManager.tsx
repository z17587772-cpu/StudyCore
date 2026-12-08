import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { database } from "../data/localDatabase";
import {
  createKnowledgeNode,
  deleteKnowledgeNode,
  getKnowledgeTree,
  getQuestionsBySubject,
  setQuestionKnowledgePointLink,
  updateKnowledgeNode,
} from "../data/knowledgeTreeRepository";
import type { Question, Subject } from "../domain/question";
import type { KnowledgeNodeKind, KnowledgeNodeRecord, KnowledgeTreeNode } from "../domain/knowledgeTree";

const subjects: Subject[] = ["数学", "物理", "化学", "英语"];
type Editor = { kind: KnowledgeNodeKind; parentId?: string; nodeId?: string };

function findNode(nodes: KnowledgeTreeNode[], id: string | null): KnowledgeTreeNode | undefined {
  if (!id) return undefined;
  for (const node of nodes) {
    if (node.id === id) return node;
    const child = findNode(node.children, id);
    if (child) return child;
  }
  return undefined;
}

export function KnowledgeTreeManager() {
  const [subject, setSubject] = useState<Subject>("数学");
  const [tree, setTree] = useState<KnowledgeTreeNode[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loadedSubject, setLoadedSubject] = useState<Subject | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const reloadRequestId = useRef(0);
  const activeSubject = useRef(subject);

  useEffect(() => {
    activeSubject.current = subject;
  }, [subject]);

  const reload = useCallback(async () => {
    // Ignore callbacks retained by an in-flight operation after the user switches subjects.
    if (activeSubject.current !== subject) return;
    const requestId = ++reloadRequestId.current;
    setLoading(true);
    setError("");
    try {
      const [nextTree, nextQuestions] = await Promise.all([
        getKnowledgeTree(database, subject),
        getQuestionsBySubject(database, subject),
      ]);
      if (requestId !== reloadRequestId.current || activeSubject.current !== subject) return;
      setTree(nextTree);
      setQuestions(nextQuestions);
      setLoadedSubject(subject);
      setError("");
    } catch {
      if (requestId === reloadRequestId.current && activeSubject.current === subject) {
        // Never leave another subject's data visible after a failed read.
        setTree([]);
        setQuestions([]);
        setSelectedNodeId(null);
        setLoadedSubject(null);
        setError("知识树读取失败，请检查本机存储权限后重试。");
      }
    } finally {
      if (requestId === reloadRequestId.current && activeSubject.current === subject) {
        setLoading(false);
      }
    }
  }, [subject]);

  useEffect(() => {
    void reload();
    return () => {
      // Invalidate pending reads when the subject changes or the component unmounts.
      reloadRequestId.current += 1;
    };
  }, [reload]);

  const selectedNode = useMemo(() => findNode(tree, selectedNodeId), [tree, selectedNodeId]);
  const dataReady = !loading && !error && loadedSubject === subject;

  function beginCreate(kind: KnowledgeNodeKind, parentId?: string) {
    setEditor({ kind, parentId });
    setTitle("");
    setDescription("");
    setNotice("");
    setError("");
  }

  function beginEdit(node: KnowledgeTreeNode) {
    setEditor({ kind: node.kind, nodeId: node.id });
    setTitle(node.title);
    setDescription(node.description ?? "");
    setNotice("");
    setError("");
  }

  async function saveNode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!editor || !cleanTitle) return;
    setSaving(true);
    setError("");
    try {
      const now = Date.now();
      if (editor.nodeId) {
        await updateKnowledgeNode(database, editor.nodeId, {
          title: cleanTitle,
          description: description.trim() || undefined,
        });
        setSelectedNodeId(editor.nodeId);
        setNotice("节点已更新并保存到本机。");
      } else {
        const id = crypto.randomUUID();
        const record: KnowledgeNodeRecord = {
          id,
          subject,
          kind: editor.kind,
          title: cleanTitle,
          ...(editor.parentId ? { parentId: editor.parentId } : {}),
          sortOrder: now,
          ...(description.trim() ? { description: description.trim() } : {}),
          createdAt: now,
          updatedAt: now,
        };
        await createKnowledgeNode(database, record);
        setSelectedNodeId(id);
        if (editor.parentId) setExpanded(current => ({ ...current, [editor.parentId as string]: true }));
        setNotice(editor.kind === "chapter" ? "章节已创建并保存到本机。" : "知识点已创建并保存到本机。");
      }
      setEditor(null);
      await reload();
    } catch {
      setError("保存失败。请检查名称、父节点和本机存储状态。");
    } finally {
      setSaving(false);
    }
  }

  async function removeNode(node: KnowledgeTreeNode) {
    setError("");
    setNotice("");
    try {
      const removed = await deleteKnowledgeNode(database, node.id);
      if (!removed) {
        setError("无法删除：该节点仍有子节点或关联题目。请先处理这些关联。");
        return;
      }
      if (selectedNodeId === node.id) setSelectedNodeId(null);
      setNotice("节点已删除。");
      await reload();
    } catch {
      setError("删除失败，请稍后重试。");
    }
  }

  async function changeQuestionLink(question: Question, checked: boolean) {
    if (!selectedNode || selectedNode.kind !== "knowledge_point") return;
    const pointId = selectedNode.id;
    // Optimistically update this one link; the repository performs the read-modify-write atomically.
    setQuestions(current => current.map(item => {
      if (item.id !== question.id) return item;
      const nextIds = new Set(item.knowledgePointIds ?? []);
      if (checked) nextIds.add(pointId);
      else nextIds.delete(pointId);
      return { ...item, knowledgePointIds: [...nextIds] };
    }));
    try {
      const nextIds = await setQuestionKnowledgePointLink(database, question.id, pointId, checked);
      if (nextIds === null) {
        await reload();
        setError("题目不存在，关联未保存。");
        return;
      }
      setQuestions(current => current.map(item => item.id === question.id
        ? { ...item, knowledgePointIds: nextIds }
        : item));
      setError("");
      setNotice("题目关联已保存到本机。");
    } catch {
      await reload();
      setError("关联保存失败，请确认题目与知识点属于同一科目。");
    }
  }

  function renderChapter(chapter: KnowledgeTreeNode) {
    const isExpanded = expanded[chapter.id] !== false;
    return (
      <li className="knowledge-chapter" key={chapter.id}>
        <div className="knowledge-node-row chapter-row">
          <button
            className="knowledge-expand"
            aria-label={(isExpanded ? "折叠章节 " : "展开章节 ") + chapter.title}
            aria-expanded={isExpanded}
            onClick={() => setExpanded(current => ({ ...current, [chapter.id]: !isExpanded }))}
          >{isExpanded ? "⌄" : "›"}</button>
          <button
            className={"knowledge-node-title" + (selectedNodeId === chapter.id ? " selected" : "")}
            aria-pressed={selectedNodeId === chapter.id}
            onClick={() => setSelectedNodeId(chapter.id)}
          >{chapter.title}</button>
          <span className="knowledge-count">{chapter.children.length} 个知识点</span>
          <button className="knowledge-action" aria-label={"添加知识点到 " + chapter.title} onClick={() => beginCreate("knowledge_point", chapter.id)}>＋</button>
          <button className="knowledge-action" aria-label={"编辑 " + chapter.title} onClick={() => beginEdit(chapter)}>编辑</button>
          <button className="knowledge-action danger" aria-label={"删除 " + chapter.title} onClick={() => void removeNode(chapter)}>删除</button>
        </div>
        {isExpanded && chapter.children.length > 0 ? (
          <ul className="knowledge-children">
            {chapter.children.map(point => (
              <li className="knowledge-node-row point-row" key={point.id}>
                <span className="knowledge-point-dot" aria-hidden="true">•</span>
                <button
                  className={"knowledge-node-title" + (selectedNodeId === point.id ? " selected" : "")}
                  aria-pressed={selectedNodeId === point.id}
                  onClick={() => setSelectedNodeId(point.id)}
                >{point.title}</button>
                <button className="knowledge-action" aria-label={"编辑 " + point.title} onClick={() => beginEdit(point)}>编辑</button>
                <button className="knowledge-action danger" aria-label={"删除 " + point.title} onClick={() => void removeNode(point)}>删除</button>
              </li>
            ))}
          </ul>
        ) : null}
      </li>
    );
  }

  return (
    <section className="section knowledge-manager" aria-label="知识树管理">
      <div className="section-heading">
        <div>
          <span className="eyebrow">LOCAL KNOWLEDGE TREE</span>
          <h2>知识树</h2>
          <p>按科目整理章节与知识点，并关联本机题目</p>
        </div>
        <button className="link-button" disabled={!dataReady} onClick={() => beginCreate("chapter")}>＋ 添加章节</button>
      </div>

      <div className="knowledge-subjects" role="group" aria-label="知识树科目">
        {subjects.map(item => (
          <button key={item} className={subject === item ? "active" : ""} aria-pressed={subject === item}
            onClick={() => { setSubject(item); setSelectedNodeId(null); setEditor(null); setNotice(""); setError(""); }}>
            {item}
          </button>
        ))}
      </div>

      {error ? <p className="knowledge-message error" role="alert">{error}</p> : null}
      {notice ? <p className="knowledge-message" role="status">{notice}</p> : null}

      {editor ? (
        <form className="knowledge-editor" onSubmit={saveNode}>
          <strong>{editor.nodeId ? "编辑节点" : editor.kind === "chapter" ? "新建章节" : "新建知识点"}</strong>
          <label>节点名称
            <input aria-label="节点名称" value={title} onChange={event => setTitle(event.target.value)} maxLength={80} required />
          </label>
          <label>说明（选填）
            <textarea aria-label="节点说明" value={description} onChange={event => setDescription(event.target.value)} rows={2} maxLength={300} />
          </label>
          <div className="knowledge-editor-actions">
            <button className="primary-button" type="submit" disabled={saving || !title.trim()}>{saving ? "保存中…" : "保存节点"}</button>
            <button className="secondary-button" type="button" onClick={() => setEditor(null)}>取消</button>
          </div>
        </form>
      ) : null}

      {loading || (!error && loadedSubject !== subject) ? <div className="empty-state" role="status">正在读取本机知识树…</div> : error ? (
        <div className="knowledge-empty" aria-live="polite">
          <strong>暂时无法显示这个科目的知识树</strong>
          <p>读取失败时不会显示其他科目的旧数据。请修复本机存储问题后重试。</p>
          <button className="secondary-button" onClick={() => void reload()}>重试读取</button>
        </div>
      ) : tree.length ? (
        <ul className="knowledge-tree">{tree.map(renderChapter)}</ul>
      ) : (
        <div className="knowledge-empty">
          <strong>这个科目还没有章节</strong>
          <p>先创建一个章节，再向其中添加知识点。内容只保存在当前设备。</p>
          <button className="secondary-button" onClick={() => beginCreate("chapter")}>创建第一个章节</button>
        </div>
      )}

      {dataReady && selectedNode ? (
        <div className="knowledge-detail">
          <div className="knowledge-detail-heading">
            <div><small>{selectedNode.kind === "chapter" ? "章节" : "知识点"} · {subject}</small><strong>{selectedNode.title}</strong></div>
            {selectedNode.kind === "knowledge_point" ? <span>{questions.filter(question => question.knowledgePointIds?.includes(selectedNode.id)).length} 道关联题</span> : null}
          </div>
          {selectedNode.description ? <p>{selectedNode.description}</p> : null}
          {selectedNode.kind === "knowledge_point" ? (
            <div className="knowledge-question-links">
              <strong>关联本机题目</strong>
              <p>勾选题目即可建立关联；同一道题可以关联多个知识点。</p>
              {questions.length ? questions.map(question => (
                <label className="knowledge-question-option" key={question.id}>
                  <input type="checkbox" aria-label={"关联题目：" + question.title}
                    checked={(question.knowledgePointIds ?? []).includes(selectedNode.id)}
                    onChange={event => void changeQuestionLink(question, event.target.checked)} />
                  <span><strong>{question.title}</strong><small>{question.chapter}</small></span>
                </label>
              )) : <div className="empty-state">该科目暂无本机题目，导入题目后即可关联。</div>}
            </div>
          ) : <p className="knowledge-hint">选择一个知识点，即可管理它关联的题目。</p>}
        </div>
      ) : null}
    </section>
  );
}
