# M6-B Attempt 持久化边界审查

> 状态：静态审查备忘录 / 非实现 / 非正式 M3 验收  
> 日期：2026-12-09  
> 对照基线：`feature/m3-fix-mj1-state-isolation`，PR #27 head `9a1a37f3c0cbccb8351ad977cf8be58443114774`  
> 审查文件：`src/data/localDatabase.ts`、`src/App.tsx`、`src/domain/question.ts`

## 1. 结论

当前本机作答记录可以在 Dexie 事务中原子地新增 Attempt 并更新错题汇总，但它尚不具备 M6-B 所要求的提交幂等、判分规则追溯、题目版本追溯和失败后同一 Attempt 恢复能力。

因此，**现在不应直接扩展现有 `recordAttempt` 并宣称 M6-B 完成**。先建立应用层 Attempt 命令契约，再在独立 PR 中实现和验证。

本审查只读代码；没有修改 M3 数据库、schema、migration 或现有作答数据。

## 2. 代码事实

### 2.1 Attempt 当前记录结构

`AttemptRecord` 当前字段：
- `id?: number`：Dexie 自增主键；
- `questionId`；
- `selectedAnswer: string[]`；
- `isCorrect: 0 | 1`；
- `answeredAt`。

未见稳定 `attemptId`、题目 revision/snapshot、评分规则版本、原始文本作答、规范化作答、判分状态或持久化状态字段。

### 2.2 当前写入事务

`recordAttempt` 在一个 Dexie read-write transaction 中同时操作 `attempts` 与 `mistakes`：
1. 无条件向 `attempts` 执行 `add`；
2. 查询该题现有 `mistakes`；
3. 答对时更新 `lastCorrectAt`；
4. 答错时累加 `wrongCount` 并将错题标为未解决。

这保证了单次调用中 Attempt 和 Mistake 的原子性，但不等于跨重试幂等。相同逻辑提交再次调用会再插入一条 Attempt；错误作答也会再次累加 `wrongCount`。

### 2.3 UI 提交与持久化状态

当前 M3 基线 `App.tsx` 在调用 `recordAttempt` 前就设置 `graded=true`，随后才写数据库。若写入失败，页面显示保存失败提示，但没有同一逻辑 Attempt 的显式重试操作，也没有区分“待保存结果”与“已保存结果”的状态对象。

### 2.4 题目与判分追溯

当前 `Question` 有题目 ID、题型、答案和解析，但未见不可变 revision 字段。旧 `AttemptRecord` 仅保存 `questionId` 和所选 option ID，不能仅凭自身重建作答当时的题干、选项、正确答案或判分规则。

## 3. 风险与优先级

| 级别 | 缺口 | 可能后果 | 建议门禁 |
|---|---|---|---|
| P0 | 无稳定 attemptId / 幂等唯一约束 | 双击、重试可能重复计数 | 同 ID 重复提交必须只产生一条逻辑 Attempt |
| P0 | 判分完成与保存完成没有可恢复状态模型 | 写入失败后用户无法可靠重试 | 保留同一判分结果和 attemptId，支持只重试持久化 |
| P1 | 无 questionRevision / 快照 | 题目编辑后历史作答失去可解释性 | 记录不可变 revision 或最小完整快照 |
| P1 | 无 gradingRuleVersion | 历史判分规则无法追溯 | 保存稳定评分规则版本和 feedbackCode |
| P1 | 只存 option ID | 未来选项 ID 变更时历史回答难以解释 | 同时保存提交时的选项 ID 与题目 revision 关联 |
| P2 | 无原始/规范化文本作答字段 | 后续填空、计算题复盘与审计受限 | 由题型契约明确原始答案保存边界 |

## 4. 建议的 M6-B1 应用层契约（非数据库 schema）

提交命令至少应包含：
- `attemptId`：调用方在首次提交前生成，重试必须复用；
- `questionId` 与 `questionRevision`；
- `rawResponse`：按题型定义的不可变原始输入；
- `gradingResult`：判分状态、feedbackCode、gradingRuleVersion；
- `submittedAt`。

持久化结果至少区分：
- `saved`：Attempt 和相关错题更新已在同一事务成功提交；
- `failed_retryable`：本次事务失败，保留同一命令供重试；
- `duplicate`：相同 attemptId 已保存，返回既有结果，不重复增加统计。

实现时必须保证：
1. 同一 attemptId 在本机数据库内唯一；
2. Attempt 与 Mistake 更新处于同一事务；
3. 幂等检查和新增记录处于同一 read-write transaction，避免竞态；
4. 同一 attemptId 的重试不得再次判分或再次累加错题；
5. 不将 UI 的 React state 作为唯一恢复来源；
6. 历史 Attempt 不因题库答案修改而静默重判。

这些是应用层行为要求，不是要求现在新增 Dexie 字段；实际 schema 变更必须在 M3 验收与独立 migration 评审后决定。

## 5. 必需测试

- 首次提交成功：Attempt 1 条，错题汇总正确；
- 同一 attemptId 顺序重复提交：Attempt 仍 1 条；
- 同一 attemptId 并发提交：最多 1 条逻辑记录；
- 不同 attemptId 同题连续答错：两条 Attempt，wrongCount 按规则增加；
- 事务失败：Attempt 与 Mistake 均不部分提交；
- 同一 attemptId 失败后重试：只提交一次，不重复判分/累计；
- 相同 attemptId 携带不同 questionId 或不同 payload：明确拒绝冲突；
- 题目 revision 更新后：历史记录仍可解释为旧 revision；
- 应用刷新后：能够识别未保存提交，或明确说明该能力暂未支持。

## 6. 实施前置条件

- PR #20/#22/#27 的 M3 数据层独立 review 和 Android 真机验收仍未完成；
- 当前 `localDatabase.ts` 直接暴露 Dexie 表与函数，尚未形成独立的 Attempt repository/application-command boundary；
- 不得借 M6-B 偷渡 Q1 题库模型、云同步、M4 或 M7。

下一步应先审查 M3 数据访问边界，再建立纯应用层命令接口和 fake/in-memory 测试；只有确认事务语义后，才评估最小 Dexie migration。 
