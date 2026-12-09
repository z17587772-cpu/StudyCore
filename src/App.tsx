import { useEffect, useMemo, useRef, useState } from "react";
import { demoQuestions } from "./data/demoQuestions";
import { MathText } from "./components/MathText";
import { ForceResultantLab } from "./components/ForceResultantLab";
import { RedoxTransferLab } from "./components/RedoxTransferLab";
import { KnowledgeTreeManager } from "./components/KnowledgeTreeManager";
import { isPracticeQuestionSupported, type Question, type Subject } from "./domain/question";
import { gradeObjectiveQuestion, gradeTrueFalseOptionQuestion } from "./domain/grading";
import { clearLearningRecords, database, getLearningSummary, getUnresolvedMistakes, recordAttempt, seedQuestions, setMistakeResolved, setMistakeReflection } from "./data/localDatabase";

type Tab = "首页" | "题库" | "学习" | "我的";
type PersistedState = { dark: boolean; done: string[] };
const STORAGE_KEY = "studycore-ui-v1";
const subjects: Subject[] = ["数学", "物理", "化学", "英语"];
const questionTypeLabels: Record<Question["type"], string> = {
  single_choice: "单选题", multiple_choice: "多选题", true_false: "判断题",
  fill_blank: "填空题", question_group: "题组",
};
const nav: { label: Tab; icon: string }[] = [
  { label: "首页", icon: "⌂" }, { label: "题库", icon: "▤" },
  { label: "学习", icon: "◉" }, { label: "我的", icon: "◎" },
];

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { dark: false, done: [] };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      dark: Boolean(parsed.dark),
      done: Array.isArray(parsed.done) ? parsed.done.filter((x): x is string => typeof x === "string") : [],

    };
  } catch {
    return { dark: false, done: [] };
  }
}

function App() {
  const initial = useMemo(loadState, []);
  const [tab, setTab] = useState<Tab>("首页");
  const [practice, setPractice] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [graded, setGraded] = useState(false);
  const [gradedCorrect, setGradedCorrect] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);
  const [gradingNotice, setGradingNotice] = useState("");
  const [dark, setDark] = useState(initial.dark);
  const [done, setDone] = useState(initial.done);
  const [questionBank, setQuestionBank] = useState<Question[]>(demoQuestions);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [storageError, setStorageError] = useState("");
  const [filter, setFilter] = useState<"全部" | Subject>("全部");
  const [query, setQuery] = useState("");
  const [showExplanation, setShowExplanation] = useState(false);
  const [mistakeBookOpen, setMistakeBookOpen] = useState(false);
  const [mistakeItems, setMistakeItems] = useState<Awaited<ReturnType<typeof getUnresolvedMistakes>>>([]);
  const [mistakeLoading, setMistakeLoading] = useState(false);
  const [reflectionDrafts, setReflectionDrafts] = useState<Record<string, string>>({});
  const [mistakeMessage, setMistakeMessage] = useState("");
  const [clearRecordsRequested, setClearRecordsRequested] = useState(false);
  const [backupExported, setBackupExported] = useState(false);
  const [clearConfirmationChecked, setClearConfirmationChecked] = useState(false);
  const [clearingRecords, setClearingRecords] = useState(false);
  const [clearRecordsError, setClearRecordsError] = useState("");
  const question: Question = questionBank[questionIndex % questionBank.length] ?? demoQuestions[0];
  const practiceSupported = isPracticeQuestionSupported(question);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ dark, done })); } catch { /* Preferences are optional. */ }
  }, [dark, done]);

  useEffect(() => {
    let active = true;
    async function hydrateLocalData() {
      try {
        await seedQuestions(database, demoQuestions);
        const savedQuestions = await database.questions.toArray();
        const summary = await getLearningSummary(database);
        if (active) {
          setQuestionBank(savedQuestions.length ? savedQuestions : demoQuestions);
          setAttempts(summary.attempts);
          setCorrect(summary.correct);
          setMistakes(summary.mistakes);
          setStorageError("");
        }
      } catch {
        if (active) setStorageError("本机数据库暂不可用，当前作答可能无法保存。请检查浏览器存储权限。");
      }
    }
    void hydrateLocalData();
    return () => { active = false; };
  }, []);

  const filtered = questionBank.filter(item =>
    (filter === "全部" || item.subject === filter) &&
    `${item.subject} ${item.chapter} ${item.title} ${item.stem}`.toLowerCase().includes(query.toLowerCase()),
  );

  function leavePractice() {
    setPractice(false); setSelected([]); setGraded(false); setGradedCorrect(null); setGradingNotice(""); setShowExplanation(false);
  }
  function startPractice(index = 0) {
    setQuestionIndex(index); setSelected([]); setGraded(false); setGradedCorrect(null); setGradingNotice(""); setShowExplanation(false); setPractice(true);
  }
  async function submitAnswer() {
    if (!practiceSupported || !selected.length || graded || submitLock.current) return;
    submitLock.current = true;
    setSubmitting(true);
    try {
      let isCorrect: boolean;
      if (question.type === "single_choice" || question.type === "multiple_choice") {
        const result = gradeObjectiveQuestion(question, selected);
        if (result.status !== "graded") {
          setGradingNotice(result.status === "invalid_question"
            ? "题目配置有误，暂不判分，也不会记录本次作答。"
            : result.status === "invalid_response"
              ? "提交内容无效，请重新选择答案。"
              : "当前题型暂不支持自动判分。");
          return;
        }
        isCorrect = result.isCorrect;
      } else if (question.type === "true_false") {
        const result = gradeTrueFalseOptionQuestion(question, selected);
        if (result.status !== "graded") {
          setGradingNotice(result.status === "invalid_question"
            ? "判断题选项配置不明确，暂不判分，也不会记录本次作答。"
            : "提交内容无效，请重新选择答案。");
          return;
        }
        isCorrect = result.isCorrect;
      } else {
        setGradingNotice("当前题型暂不支持自动判分。");
        return;
      }

      setGradingNotice("");
      try {
        await recordAttempt(database, question.id, selected, isCorrect);
      } catch {
        setStorageError("本次作答尚未保存，请检查本机存储权限后重新提交。");
        return;
      }

      // Only expose the graded state after the attempt transaction commits.
      setGradedCorrect(isCorrect);
      setGraded(true);
      try {
        const summary = await getLearningSummary(database);
        setAttempts(summary.attempts);
        setCorrect(summary.correct);
        setMistakes(summary.mistakes);
        setStorageError("");
      } catch {
        setStorageError("作答已保存，但学习统计刷新失败；重新进入页面后会重新读取记录。");
      }
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }
  function nextQuestion() {
    setQuestionIndex(value => (value + 1) % questionBank.length);
    setSelected([]); setGraded(false); setGradedCorrect(null); setGradingNotice(""); setShowExplanation(false);
  }
  async function openMistakeBook() {
    setMistakeBookOpen(true);
    setMistakeLoading(true);
    try {
      const items = await getUnresolvedMistakes(database);
      setMistakeItems(items);
      setReflectionDrafts(Object.fromEntries(items.map(({ mistake }) => [mistake.questionId, mistake.reflection ?? ""])));
      setMistakeMessage("");
      setStorageError("");
    } catch {
      setStorageError("读取本机错题失败，请检查浏览器存储权限。");
    } finally {
      setMistakeLoading(false);
    }
  }
  async function saveMistakeReflection(questionId: string) {
    try {
      const saved = await setMistakeReflection(database, questionId, reflectionDrafts[questionId] ?? "");
      if (!saved) {
        setStorageError("找不到对应错题，复盘未保存。");
        return;
      }
      setMistakeItems(await getUnresolvedMistakes(database));
      setMistakeMessage("复盘已保存到本机。");
      setStorageError("");
    } catch {
      setStorageError("保存错题复盘失败，请稍后重试。");
    }
  }
  function repracticeMistake(questionId: string) {
    const index = questionBank.findIndex(item => item.id === questionId);
    if (index < 0) {
      setStorageError("这道题已不在本机题库中，暂时无法重新练习。");
      return;
    }
    setStorageError("");
    startPractice(index);
  }
  async function markMistakeMastered(questionId: string) {
    try {
      await setMistakeResolved(database, questionId, true);
      const [items, summary] = await Promise.all([
        getUnresolvedMistakes(database),
        getLearningSummary(database),
      ]);
      setMistakeItems(items);
      setMistakes(summary.mistakes);
      setStorageError("");
    } catch {
      setStorageError("更新错题掌握状态失败，请稍后重试。");
    }
  }

  async function exportLocalBackup() {
    try {
      const [questions, savedAttempts, savedMistakes, studyTasks, syncQueue, knowledgeNodes] = await Promise.all([
        database.questions.toArray(), database.attempts.toArray(), database.mistakes.toArray(),
        database.studyTasks.toArray(), database.syncQueue.toArray(), database.knowledgeNodes.toArray(),
      ]);
      const backup = {
        format: "studycore-local-backup", version: 1, exportedAt: new Date().toISOString(),
        preferences: { dark, done },
        data: { questions, attempts: savedAttempts, mistakes: savedMistakes, studyTasks, syncQueue, knowledgeNodes },
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `studycore-local-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupExported(true);
      setClearRecordsError("");
    } catch {
      setBackupExported(false);
      setClearRecordsError("导出失败；本机记录尚未清除。请检查存储权限后重试。");
    }
  }

  async function clearLocalRecords() {
    if (!backupExported || !clearConfirmationChecked || clearingRecords) return;
    setClearingRecords(true);
    setClearRecordsError("");
    try {
      await clearLearningRecords(database);
      setAttempts(0);
      setCorrect(0);
      setMistakes(0);
      setMistakeItems([]);
      setMistakeLoading(false);
      setReflectionDrafts({});
      setMistakeMessage("");
      setDone([]);
      setClearRecordsRequested(false);
      setBackupExported(false);
      setClearConfirmationChecked(false);
      setStorageError("");
    } catch {
      setClearRecordsError("清除失败；原有界面状态已保留。请检查本机存储权限后重试。");
    } finally {
      setClearingRecords(false);
    }
  }

  return <div className={`app-shell ${dark ? "theme-dark" : ""}`}>
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">S</div><div><strong>StudyCore</strong><span>智能学习系统</span></div></div>
      <div className="side-label">学习空间</div>
      {nav.map(item => <button key={item.label} className={`side-link ${tab === item.label && !practice ? "active" : ""}`} onClick={() => { setTab(item.label); leavePractice(); }}><span>{item.icon}</span>{item.label}</button>)}
      <div className="side-spacer" /><div className="side-promo"><small>STUDY SMARTER</small><strong>每天进步一点</strong><span>让每次练习都有价值</span></div>
      <button className="theme-button" onClick={() => setDark(value => !value)}>☼　切换外观</button>
    </aside>
    <main className="main-area">
      <header className="topbar">
        {practice ? <button className="icon-button" aria-label="返回" disabled={submitting} onClick={leavePractice}>‹</button> : <div className="mobile-brand"><span className="brand-mark mini">S</span><strong>StudyCore</strong></div>}
        <strong className="topbar-title">{practice ? "专项练习" : tab === "首页" ? "学习总览" : tab}</strong>
        <button className="icon-button" aria-label="切换主题" onClick={() => setDark(value => !value)}>☼</button>
      </header>

      {practice ? <section className="practice-view">
        {storageError ? <div className="storage-warning" role="status">{storageError}</div> : null}
        {gradingNotice ? <div className="storage-warning" role="alert">{gradingNotice}</div> : null}
        <div className="practice-meta"><span>{question.subject} · {question.chapter}</span><span className="difficulty">{question.difficulty} · {questionTypeLabels[question.type]}</span></div>
        <div className="progress-track"><span style={{ width: `${(questionIndex + 1) / questionBank.length * 100}%` }} /></div>
        <p className="question-count">题目 {questionIndex + 1} / {questionBank.length}</p>
        <article className="question-card">
          <span className="eyebrow">{question.title}</span><h1><MathText text={question.stem} /></h1>
          {practiceSupported ? <><p className="hint">{question.type === "true_false" ? "请选择正确判断" : question.type === "multiple_choice" ? "可多选，请选出所有符合题意的选项" : "请选择一个最合适的答案"}</p><div className="options">{question.options?.map(option => <button key={option.id} disabled={graded || submitting} className={`option ${selected.includes(option.id) ? "selected" : ""} ${graded && question.answer.includes(option.id) ? "correct" : ""} ${graded && selected.includes(option.id) && !question.answer.includes(option.id) ? "wrong" : ""}`} onClick={() => { setSelected(current => question.type === "multiple_choice" ? (current.includes(option.id) ? current.filter(id => id !== option.id) : [...current, option.id]) : [option.id]); setGradingNotice(""); }}><span className="option-letter">{option.label}</span><span>{option.content}</span>{graded && question.answer.includes(option.id) ? <b>✓</b> : null}</button>)}</div></> : <div className="unsupported-question" role="status"><strong>该题型暂不支持</strong><p>当前练习界面尚未支持{questionTypeLabels[question.type]}。题目内容已保留，你可以退出练习；不会尝试判分，也不会写入错误的作答记录。</p></div>}
          {graded ? <div className={`feedback ${gradedCorrect ? "is-correct" : "is-wrong"}`}><strong>{gradedCorrect ? "回答正确" : "再理解一下"}</strong><span>正确答案：{question.answer.join("、")}</span><p><MathText text={question.explanation} /></p><button className="text-button" onClick={() => setShowExplanation(value => !value)}>{showExplanation ? "收起完整解析" : "查看完整解析"}</button>{showExplanation ? <div className="explanation-extra">核心方法：先识别题目考查的条件，再将条件转化为对应的物理或化学关系，最后检查结论是否符合题意。</div> : null}</div> : null}
        </article>
        <div className="practice-actions">{graded ? <button className="primary-button" onClick={nextQuestion}>下一题　→</button> : <button className="primary-button" disabled={!practiceSupported || !selected.length || submitting} onClick={submitAnswer}>{submitting ? "正在保存…" : practiceSupported ? "提交答案" : "暂不支持该题型"}</button>}<button className="secondary-button" disabled={submitting} onClick={leavePractice}>退出练习</button></div>
        <p className="demo-note">当前为演示题；作答与错题记录已保存到本机，正式题库与云同步仍在建设。</p>
      </section> : <div className="page-content">
        {tab === "首页" ? <>
          {storageError ? <div className="storage-warning" role="status">{storageError}</div> : null}
          <section className="welcome"><div className="welcome-kicker"><i />今日学习空间</div><h1>把今天，变成<br />向前的一天。</h1><p>从一个小目标开始，让每一道题都成为进步的依据。</p><button className="welcome-button" onClick={() => startPractice()}>开始今日练习　→</button><div className="welcome-orb" /></section>
          <section className="stat-grid"><div className="stat-card"><span>累计作答</span><strong>{attempts}<small>道</small></strong><em>本机 IndexedDB 记录</em></div><div className="stat-card"><span>累计正确率</span><strong>{attempts ? Math.round(correct / attempts * 100) : "—"}<small>%</small></strong><em>本机已记录作答的正确率</em></div><div className="stat-card"><span>待复习错题</span><strong>{mistakes}<small>道</small></strong><em>本机未解决错题记录</em></div><div className="stat-card"><span>连续学习</span><strong>—<small>天</small></strong><em>真实记录待接入</em></div></section>
          <section className="section"><div className="section-heading"><div><h2>今日学习计划</h2><p>按计划推进，不必一次完成所有内容</p></div><button className="link-button" onClick={() => setTab("学习")}>全部　›</button></div><div className="task-list">{[{ s: "物理", t: "力的分解与共点力平衡", d: "专题训练 · 中档/拔高" }, { s: "化学", t: "氧化还原反应", d: "薄弱知识点巩固" }, { s: "数学", t: "函数与导数", d: "错题复习 · 变式训练" }].map(item => <div className="task-row" key={item.t}><span className="subject-icon">{item.s[0]}</span><div className="task-copy"><strong>{item.t}</strong><small>{item.s} · {item.d}</small></div><button className={`task-check ${done.includes(item.t) ? "checked" : ""}`} onClick={() => setDone(list => list.includes(item.t) ? list.filter(x => x !== item.t) : [...list, item.t])}>{done.includes(item.t) ? "✓" : "完成"}</button></div>)}</div></section>
          <section className="section"><div className="section-heading"><div><h2>快速进入题库</h2><p>选择科目，开始针对性训练</p></div><button className="link-button" onClick={() => setTab("题库")}>题库　›</button></div><div className="subject-grid">{subjects.map(subject => <button className="subject-card" key={subject} onClick={() => { setTab("题库"); setFilter(subject); }}><span>{subject[0]}</span><strong>{subject}</strong><b>›</b></button>)}</div></section>
        </> : null}
        {tab === "题库" ? <>
          <section className="page-intro"><span className="eyebrow">QUESTION BANK</span><h1>智能题库</h1><p>按科目和训练目标，找到下一道值得做的题。</p></section>
          <label className="search-box">⌕<input value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索题目、章节或知识点" /></label>
          <div className="filter-row">{(["全部", ...subjects] as const).map(subject => <button key={subject} className={filter === subject ? "active" : ""} onClick={() => setFilter(subject)}>{subject}</button>)}</div>
          <div className="bank-grid">{[{ title: "真题训练", desc: "高考与地区真题", icon: "真" }, { title: "专题训练", desc: "按知识点集中突破", icon: "专" }, { title: "错题重练", desc: "回顾容易出错的题", icon: "错" }, { title: "难题训练", desc: "中档与拔高训练", icon: "难" }, { title: "实验专项", desc: "实验设计与分析", icon: "实" }, { title: "自定义题库", desc: "按自己的目标组题", icon: "自" }].map(item => <button className="bank-card" key={item.title} onClick={() => startPractice()}><span>{item.icon}</span><div><strong>{item.title}</strong><small>{item.desc}</small></div><b>›</b></button>)}</div>
          <section className="section"><div className="section-heading"><div><h2>可体验的示例题</h2><p>当前原型内置题目</p></div></div><div className="question-list">{filtered.length ? filtered.map(item => <button className="question-row" key={item.id} onClick={() => startPractice(questionBank.findIndex(questionItem => questionItem.id === item.id))}><div><small>{item.subject} · {item.chapter}</small><strong>{item.title}</strong><small>{item.difficulty} · {questionTypeLabels[item.type]}</small></div><b>›</b></button>) : <div className="empty-state">没有找到匹配题目，试试其他关键词或科目。</div>}</div></section>
        </> : null}
        {tab === "学习" ? <>
          <section className="page-intro"><span className="eyebrow">LEARNING SPACE</span><h1>学习中心</h1><p>复习、规划和分析，让训练形成闭环。</p></section>
          {mistakeBookOpen ? <section className="section mistake-book" aria-label="错题本"><div className="section-heading"><div><h2>待复习错题</h2><p>答对一次不会自动移出；由你确认是否真正掌握</p></div><button className="link-button" onClick={() => setMistakeBookOpen(false)}>收起　⌃</button></div>{mistakeMessage ? <p className="mistake-save-status" role="status">{mistakeMessage}</p> : null}{storageError ? <div className="storage-warning" role="status">{storageError}</div> : null}{mistakeLoading ? <div className="empty-state">正在读取本机错题…</div> : mistakeItems.length ? <div className="mistake-review-list">{mistakeItems.map(({ mistake, question: savedQuestion }) => <article className="mistake-review-card" key={mistake.questionId}><div className="mistake-review-meta"><span>{savedQuestion ? `${savedQuestion.subject} · ${savedQuestion.chapter}` : "题目内容暂不可用"}</span><span>错过 {mistake.wrongCount} 次</span></div><strong>{savedQuestion?.title ?? mistake.questionId}</strong><p><MathText text={savedQuestion?.stem ?? "原题可能已被移除。"} /></p><small>最近错误：{new Date(mistake.lastWrongAt).toLocaleString()}</small><label className="mistake-reflection-label">错因与复盘<textarea aria-label="错题复盘" value={reflectionDrafts[mistake.questionId] ?? mistake.reflection ?? ""} onChange={event => setReflectionDrafts(current => ({ ...current, [mistake.questionId]: event.target.value }))} placeholder="记录错因、关键思路或下次提醒" rows={3} /></label><div className="mistake-actions"><button className="secondary-button" disabled={!savedQuestion} onClick={() => repracticeMistake(mistake.questionId)}>重新练习</button><button className="task-check" onClick={() => void saveMistakeReflection(mistake.questionId)}>保存复盘</button><button className="task-check" onClick={() => void markMistakeMastered(mistake.questionId)}>已掌握</button></div></article>)}</div> : <div className="empty-state">目前没有待复习错题。完成练习后，答错的题目会自动出现在这里。</div>}</section> : null}
          <KnowledgeTreeManager />
          <div className="learning-grid">{[{ title: "错题与难题", desc: "集中管理错题，记录错误原因", icon: "错" }, { title: "学习计划", desc: "安排每日任务，跟踪完成进度", icon: "计" }, { title: "学习统计", desc: "观察训练表现与知识点变化", icon: "统" }, { title: "AI 学习助手", desc: "答疑、分析与生成针对性训练", icon: "AI" }].map(item => <button className="learning-card" key={item.title} onClick={item.title === "错题与难题" ? () => void openMistakeBook() : undefined}><span>{item.icon}</span><strong>{item.title}</strong><small>{item.desc}</small><em>{item.title === "错题与难题" ? "打开错题本" : "规划中"}</em></button>)}</div>
          <ForceResultantLab />
          <RedoxTransferLab />
          <div className="info-panel"><strong>学习闭环正在搭建</strong><p>先完成真实答题记录与本地保存，再逐步接入错题复习、学习计划和智能分析。这里不会用模拟数据冒充真实学习成果。</p></div>
        </> : null}
        {tab === "我的" ? <>
          <section className="page-intro"><span className="eyebrow">PERSONAL SPACE</span><h1>我的</h1><p>管理你的学习偏好与设备设置。</p></section>
          <div className="profile-card"><div className="profile-avatar">S</div><div><strong>我的学习空间</strong><small>个人高考备考工作台</small></div></div>
          <div className="settings-list"><button onClick={() => setDark(value => !value)}><span><strong>外观模式</strong><small>{dark ? "深色模式" : "浅色模式"}</small></span><b>›</b></button><button onClick={() => { setClearRecordsRequested(true); setBackupExported(false); setClearConfirmationChecked(false); setClearRecordsError(""); }}><span><strong>本机演示数据</strong><small>导出备份并确认后，清除本机作答与错题记录</small></span><b>›</b></button><button><span><strong>数据与隐私</strong><small>本机 IndexedDB；云同步尚未连接</small></span><b>›</b></button><button><span><strong>关于 StudyCore</strong><small>手机优先的个人学习系统</small></span><b>›</b></button></div>
          {clearRecordsRequested ? <section className="clear-records-panel" aria-label="清除本机学习记录确认"><h2>清除本机学习记录</h2><p>此操作会永久删除本机的作答历史、错题及错题复盘。题库、知识树和学习任务内容不会被清除；首页演示任务的完成标记会重置。云同步尚未启用，清除后无法从云端恢复。</p><button className="secondary-button" onClick={() => void exportLocalBackup()}>导出完整 JSON 备份</button>{backupExported ? <p className="backup-status" role="status">已发起备份下载。请确认文件已保存，再继续清除。</p> : <p className="backup-status">请先导出备份；确认文件已保存后，才能继续。</p>}{clearRecordsError ? <p className="clear-records-error" role="alert">{clearRecordsError}</p> : null}<label className="clear-records-check"><input type="checkbox" checked={clearConfirmationChecked} disabled={!backupExported || clearingRecords} onChange={event => setClearConfirmationChecked(event.target.checked)} />我已确认备份文件已保存，并理解清除后无法恢复。</label><div className="clear-records-actions"><button className="secondary-button" disabled={clearingRecords} onClick={() => { setClearRecordsRequested(false); setBackupExported(false); setClearConfirmationChecked(false); setClearRecordsError(""); }}>取消</button><button className="primary-button" disabled={!backupExported || !clearConfirmationChecked || clearingRecords} onClick={() => void clearLocalRecords()}>{clearingRecords ? "正在清除…" : "确认清除学习记录"}</button></div></section> : null}
        </> : null}
      </div>}
    </main>
    {!practice ? <nav className="bottom-nav" aria-label="主导航">{nav.map(item => <button key={item.label} className={tab === item.label ? "active" : ""} onClick={() => setTab(item.label)}><span>{item.icon}</span>{item.label}</button>)}</nav> : null}
  </div>;
}

export default App;