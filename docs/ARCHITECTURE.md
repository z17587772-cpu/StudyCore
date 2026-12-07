# StudyCore 技术架构（提案）

> 当前为架构基线提案；M1–M4 的技术 spike 与实际原型检查通过后再锁定版本。

## 1. 总体结构

```text
React Web / PWA
  ├─ UI / Routing / State
  ├─ Question Renderer (KaTeX, media, SVG)
  ├─ Domain Services (attempt, scoring, review)
  ├─ Local Repository (Dexie / IndexedDB)
  └─ Sync Queue
          │ HTTPS API
          ▼
Node.js + TypeScript + Express
  ├─ Auth & Authorization
  ├─ Question / Plan / Attempt APIs
  ├─ Sync & Idempotency
  ├─ AI Provider Adapter
  └─ Prisma
          │
   SQLite dev → PostgreSQL/MySQL production decision
```

## 2. 前端建议

- React + TypeScript + Vite：沿用已有 StudyCore React 原型，避免重写。
- Tailwind CSS：建立色彩、间距、字号、圆角和响应式 token。
- PWA + Service Worker：缓存应用壳、静态资源和已下载题包。
- Dexie：IndexedDB schema、索引、版本迁移和离线查询。
- KaTeX：数学/物理/化学公式展示；复杂公式输入按需评估 MathLive。
- SVG/Canvas：重点题交互讲解，动画模型与题目数据分离。

## 3. 服务端建议

- Node.js + TypeScript + Express。
- Prisma 作为 ORM；开发阶段可用 SQLite。
- 生产数据库 PostgreSQL 或 MySQL 暂不预设，按托管平台、数据区域和备份方案决策。
- AI Provider Adapter 将模型调用与业务逻辑隔离；密钥只保存在服务端。
- API 请求采用用户级授权、速率限制、幂等键和输入校验。

## 4. 本地优先与同步

- 用户答题先写本地 IndexedDB，保证断网时记录不丢。
- 每个变更生成 operation_id、entity_id、base_version、updated_at。
- 同步队列按依赖顺序重试；服务端通过 operation_id 保证幂等。
- 题库公共内容由服务端版本控制；个人答题事件采用追加式事件日志。
- 删除用 tombstone，避免设备间复活已删除数据。
- 冲突解决策略需在 M4 设计评审后确定，不以简单“最后写入覆盖”处理所有实体。

## 5. 关键数据实体

Subject、Chapter、KnowledgePoint、Question、QuestionOption、QuestionGroup、QuestionAsset、QuestionSource、LicenseRecord、ReviewStatus、Attempt、AnswerRecord、WrongQuestion、ErrorTag、ReviewLog、FSRSCard、StudyPlan、PlanTask、DailyGoal、UserPreference、SyncOperation、AuditLog。

## 5.1 知识树与题目关联（M3-01）
- `KnowledgeNodeRecord` 使用稳定 ID，节点类型为 chapter 或 knowledge_point；章节为根节点，知识点通过 parentId 构成层级。
- 节点包含 subject、title、sortOrder、description、createdAt、updatedAt；父子节点必须属于同一科目，禁止循环引用。
- `Question.knowledgePointIds` 为可选多值关系；旧题目可以暂时不分类，保留原有自由文本 chapter 字段。
- Dexie v2 新增 knowledgeNodes 表与题目多入口索引；v1→v2 不重写旧题目，其他已有数据表保持不变。
- 通过 Repository 访问知识树，禁止 UI 直接拼接多表 IndexedDB 查询；删除仅允许无子节点、无题目引用的叶子节点。

## 5.2 知识树 UI 接入（M3-02）
- KnowledgeTreeManager 位于学习中心，负责科目切换、章节/知识点编辑与题目关联；不直接查询 Dexie。
- UI 通过 knowledgeTreeRepository 读取树、按科目读取题目、创建/更新/删除节点和更新题目多知识点关联。
- 题目可关联同一科目的多个知识点；节点删除规则由 Repository 强制执行，UI 展示不可删除原因。
- 所有变更写入本机 IndexedDB；没有自动生成课程目录或批量改写旧题目。云同步与遥测不属于本阶段。

## 6. 公式、题型与媒体

- Question body 使用结构化内容块，不将所有题干硬编码成纯 HTML。
- 公式以 LaTeX 源码存储，KaTeX 渲染；保留纯文本回退。
- 图片资源保存尺寸、来源和替代文本。
- 题型判分逻辑独立于 UI，单测覆盖多选全对、部分分、填空标准化和题组。
- 动画组件以明确状态输入输出，支持暂停、单步、重置。

## 7. AI 质量与安全

- AI 只经后端调用；前端不可见密钥。
- 生成题使用结构化 schema，验证题干、答案、解析、知识点和难度字段。
- 新生成题进入待审核状态，默认不进入正式真题库。
- 保存模型名、prompt 版本、生成时间和审核状态，便于复现与追踪。
- 对用户上传内容做大小、格式和安全检查；对日志进行敏感字段脱敏。

## 8. 待验证事项

1. 现有 V0.1 原型代码目录、依赖、路由和组件实际情况。
2. KaTeX 字体资源离线打包与 Android WebView 兼容性。
3. Dexie schema 迁移和跨设备同步策略。
4. ts-fsrs 锁定版本、Node.js 运行时要求及调度数据迁移。
5. 目标部署区域、数据库服务和隐私要求。
