import { expect, test } from "@playwright/test";

test("mobile navigation and demo answering flow work", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "主导航" });
  await expect(nav).toBeVisible();
  await expect(page.getByRole("heading", { name: /把今天/ })).toBeVisible();

  await nav.getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /共点力平衡/ }).click();
  await expect(nav).toHaveCount(0);
  await expect(page.locator(".katex").first()).toBeVisible();
  await page.getByRole("button", { name: /B.*10 N/ }).click();
  await page.getByRole("button", { name: "提交答案" }).click();
  await expect(page.getByText("回答正确")).toBeVisible();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
});

for (const width of [320, 360, 390, 430]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const widthCheck = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(widthCheck.document).toBeLessThanOrEqual(widthCheck.viewport);
    expect(widthCheck.body).toBeLessThanOrEqual(widthCheck.viewport);
    await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "题库" }).click();
    const bankWidths = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(bankWidths.document).toBeLessThanOrEqual(bankWidths.viewport);
  });
}

test("the app shell remains available after the first visit when offline", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) throw new Error("Service workers are unavailable");
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: /把今天/ })).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "题库" }).click();
  await page.getByRole("button", { name: /共点力平衡/ }).click();
  await expect(page.locator(".katex").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: /把今天/ })).toBeVisible();
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "题库" }).click();
  await page.getByRole("button", { name: /共点力平衡/ }).click();
  await expect(page.locator(".katex").first()).toBeVisible();
  await context.setOffline(false);
});


test("local mistake book lists a wrong answer and lets the learner confirm mastery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "主导航" });
  await nav.getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /共点力平衡/ }).click();
  await page.getByRole("button", { name: /A.*5 N/ }).click();
  await page.getByRole("button", { name: "提交答案" }).click();
  await expect(page.getByText("再理解一下")).toBeVisible();

  await page.getByRole("button", { name: /退出练习/ }).click();
  await nav.getByRole("button", { name: /学习/ }).click();
  await page.getByRole("button", { name: /错题与难题/ }).click();
  await expect(page.getByRole("heading", { name: "待复习错题" })).toBeVisible();
  await expect(page.getByText(/物体在三个共点力作用下/)).toBeVisible();
  const reflection = page.getByRole("textbox", { name: "错题复盘" });
  await reflection.fill("漏看了合力方向；先画受力图再判断。");
  await page.getByRole("button", { name: "保存复盘" }).click();
  await expect(page.getByText("复盘已保存到本机。")).toBeVisible();

  await page.reload();
  const reloadedNav = page.getByRole("navigation", { name: "主导航" });
  await reloadedNav.getByRole("button", { name: /学习/ }).click();
  await page.getByRole("button", { name: /错题与难题/ }).click();
  await expect(page.getByRole("textbox", { name: "错题复盘" })).toHaveValue("漏看了合力方向；先画受力图再判断。");
  await page.getByRole("button", { name: "重新练习" }).click();
  await expect(page.getByRole("heading", { name: /物体在三个共点力作用下/ })).toBeVisible();
  await page.getByRole("button", { name: /退出练习/ }).click();
  await reloadedNav.getByRole("button", { name: /学习/ }).click();
  await page.getByRole("button", { name: /错题与难题/ }).click();
  await page.getByRole("button", { name: "已掌握" }).click();
  await expect(page.getByText(/目前没有待复习错题/)).toBeVisible();
});


test("KaTeX formulas stay inside the mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "题库" }).click();
  await page.getByRole("button", { name: /共点力平衡/ }).click();
  await expect(page.locator(".katex").first()).toBeVisible();
  await page.getByRole("button", { name: /B.*10 N/ }).click();
  await page.getByRole("button", { name: "提交答案" }).click();
  await expect(page.locator(".math-expression-display").first()).toBeVisible();
  const layout = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    formulaOverflow: getComputedStyle(document.querySelector(".math-expression-display")!).overflowX,
  }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(["auto", "scroll"]).toContain(layout.formulaOverflow);
});

test("force resultant lab is keyboard accessible and fits a 320px phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "学习" }).click();
  const lab = page.getByRole("region", { name: "共点力合成与平衡" });
  await expect(lab.locator(".force-status")).toHaveText("合力为零 · 平衡");
  const direction = lab.getByRole("slider", { name: "力 F2 方向" });
  await direction.focus();
  await direction.press("ArrowRight");
  await expect(lab.locator(".force-status")).toHaveText("合力不为零");
  const layout = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  await expect(lab.locator("svg[role=img]")).toHaveAttribute("aria-labelledby", "force-svg-title force-svg-desc");
});

test("force lab disables automatic playback when reduced motion is preferred", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "学习" }).click();
  const lab = page.getByRole("region", { name: "共点力合成与平衡" });
  await expect(lab.getByText(/自动播放已关闭/)).toBeVisible();
  await expect(lab.getByRole("button", { name: "播放" })).toBeDisabled();
  await expect(lab.getByRole("button", { name: /单步/ })).toBeEnabled();
});

test("redox electron transfer lab steps through five electrons on a 360px phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "学习" }).click();
  const lab = page.getByRole("region", { name: "氧化还原：电子转移" });
  await expect(lab.getByRole("progressbar", { name: "电子转移进度" })).toHaveAttribute("aria-valuenow", "0");
  await lab.getByRole("button", { name: "转移下一个电子" }).click();
  await expect(lab.getByRole("progressbar", { name: "电子转移进度" })).toHaveAttribute("aria-valuenow", "1");
  await expect(lab.getByText("1 / 5 e⁻")).toBeVisible();
  await lab.getByRole("button", { name: "重置" }).click();
  await expect(lab.getByRole("progressbar", { name: "电子转移进度" })).toHaveAttribute("aria-valuenow", "0");
  const layout = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
});

test("redox lab respects reduced motion and keeps manual stepping available", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "学习" }).click();
  const lab = page.getByRole("region", { name: "氧化还原：电子转移" });
  await expect(lab.getByRole("button", { name: "自动演示" })).toBeDisabled();
  await expect(lab.getByRole("button", { name: "转移下一个电子" })).toBeEnabled();
});


test("maximum same-direction forces keep resultant arrow inside the SVG viewBox", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "学习" }).click();
  const lab = page.getByRole("region", { name: "共点力合成与平衡" });
  const f1Magnitude = lab.getByRole("slider", { name: "力 F1 大小" });
  const f2Magnitude = lab.getByRole("slider", { name: "力 F2 大小" });
  const f1Direction = lab.getByRole("slider", { name: "力 F1 方向" });
  const f2Direction = lab.getByRole("slider", { name: "力 F2 方向" });

  await f1Magnitude.press("End");
  await f2Magnitude.press("End");
  await f1Direction.press("Home");
  await f2Direction.press("Home");
  await expect(lab.locator(".force-result-panel strong").first()).toContainText("40.00");

  const result = lab.locator(".force-result");
  const horizontal = {
    x: Number(await result.getAttribute("x2")),
    y: Number(await result.getAttribute("y2")),
  };
  expect(horizontal.x).toBeGreaterThan(18);
  expect(horizontal.x).toBeLessThan(302);
  expect(horizontal.y).toBeGreaterThan(18);
  expect(horizontal.y).toBeLessThan(226);

  for (let step = 0; step < 18; step += 1) {
    await f1Direction.press("ArrowRight");
    await f2Direction.press("ArrowRight");
  }
  const vertical = {
    x: Number(await result.getAttribute("x2")),
    y: Number(await result.getAttribute("y2")),
  };
  expect(vertical.x).toBeGreaterThan(18);
  expect(vertical.x).toBeLessThan(302);
  expect(vertical.y).toBeGreaterThan(18);
  expect(vertical.y).toBeLessThan(226);
});


test("clearing local learning history requires a backup and explicit confirmation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "主导航" });
  await nav.getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /共点力平衡/ }).click();
  await page.getByRole("button", { name: /A.*5 N/ }).click();
  await page.getByRole("button", { name: "提交答案" }).click();
  await expect(page.getByText("再理解一下")).toBeVisible();
  await page.getByRole("button", { name: /退出练习/ }).click();

  await nav.getByRole("button", { name: /我的/ }).click();
  await page.getByRole("button", { name: /本机演示数据/ }).click();
  const clearPanel = page.getByRole("region", { name: "清除本机学习记录确认" });
  await expect(clearPanel.getByText(/永久删除本机的作答历史/)).toBeVisible();
  const clearButton = clearPanel.getByRole("button", { name: "确认清除学习记录" });
  await expect(clearButton).toBeDisabled();

  const downloadPromise = page.waitForEvent("download");
  await clearPanel.getByRole("button", { name: "导出完整 JSON 备份" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^studycore-local-backup-.*\.json$/);
  await expect(clearPanel.getByText(/已发起备份下载/)).toBeVisible();
  await clearPanel.getByRole("checkbox", { name: /我已确认备份文件已保存/ }).check();
  await expect(clearButton).toBeEnabled();
  await clearButton.click();

  await nav.getByRole("button", { name: /首页/ }).click();
  await expect(page.locator(".stat-card").nth(0).locator("strong")).toContainText("0");
  await expect(page.locator(".stat-card").nth(1).locator("strong")).toContainText("—");
  await expect(page.locator(".stat-card").nth(2).locator("strong")).toContainText("0");

  await nav.getByRole("button", { name: /学习/ }).click();
  await page.getByRole("button", { name: /错题与难题/ }).click();
  await expect(page.getByText(/目前没有待复习错题/)).toBeVisible();
});

test("unsupported question types show a safe fallback instead of crashing practice", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(async () => (await indexedDB.databases()).some(item => item.name === "StudyCore" && item.version === 20));
  await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction("questions", "readwrite");
      transaction.objectStore("questions").put({
        id: "000-e2e-fill-blank", subject: "物理", chapter: "E2E", title: "题组降级回归",
        stem: "这是一道用于验证题型安全降级的填空题。", type: "fill_blank", options: [],
        answer: ["测试答案"], explanation: "此题不应进入单选判分流程。", difficulty: "基础",
        source: { kind: "user", label: "Playwright 回归测试" },
      });
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    db.close();
  });
  await page.reload();
  const nav = page.getByRole("navigation", { name: "主导航" });
  await nav.getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /题组降级回归/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "该题型暂不支持" })).toBeVisible();
  await expect(page.getByRole("button", { name: "暂不支持该题型" })).toBeDisabled();
  await expect(page.getByRole("heading", { name: "页面暂时无法显示" })).toHaveCount(0);
});

test("knowledge tree never shows the previous subject after a read failure and can recover", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "主导航" });
  await nav.getByRole("button", { name: "学习" }).click();
  const manager = page.getByRole("region", { name: "知识树管理" });

  await expect(manager.getByText("这个科目还没有章节")).toBeVisible();
  await manager.getByRole("button", { name: /添加章节/ }).click();
  await manager.getByRole("textbox", { name: "节点名称" }).fill("数学专属章节");
  await manager.getByRole("button", { name: "保存节点" }).click();
  await expect(manager.getByRole("button", { name: "数学专属章节", exact: true })).toBeVisible();

  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("StudyCore", 20);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("knowledgeNodes", "readwrite");
      tx.objectStore("knowledgeNodes").add({
        id: "orphan-physics-node",
        subject: "物理",
        kind: "knowledge_point",
        title: "损坏的物理知识点",
        parentId: "missing-physics-parent",
        sortOrder: 0,
        createdAt: 1,
        updatedAt: 1,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });

  await manager.getByRole("button", { name: "物理", exact: true }).click();
  await expect(manager.getByRole("alert")).toContainText("知识树读取失败");
  await expect(manager.getByRole("button", { name: "数学专属章节", exact: true })).toHaveCount(0);
  await expect(manager.getByText("这个科目还没有章节")).toHaveCount(0);
  await expect(manager.getByRole("button", { name: "添加章节" })).toBeDisabled();
  await expect(manager.getByRole("button", { name: "重试读取" })).toBeVisible();

  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("StudyCore", 20);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("knowledgeNodes", "readwrite");
      tx.objectStore("knowledgeNodes").delete("orphan-physics-node");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });

  await manager.getByRole("button", { name: "重试读取" }).click();
  await expect(manager.getByText("这个科目还没有章节")).toBeVisible();
  await expect(manager.getByRole("button", { name: "数学专属章节", exact: true })).toHaveCount(0);
});


test("invalid single-choice question configuration is not graded or persisted", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(async () => (await indexedDB.databases()).some(item => item.name === "StudyCore" && item.version === 20));
  await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction("questions", "readwrite");
      const store = transaction.objectStore("questions");
      const get = store.get("phy-001");
      get.onsuccess = () => {
        const question = get.result;
        if (!question) {
          reject(new Error("Expected seeded demo question was not found"));
          return;
        }
        question.answer = ["missing-option-id"];
        store.put(question);
      };
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    db.close();
  });

  await page.reload();
  const nav = page.getByRole("navigation", { name: "主导航" });
  await nav.getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /共点力平衡/ }).click();
  await page.getByRole("button", { name: /B.*10 N/ }).click();
  await page.getByRole("button", { name: "提交答案" }).click();

  await expect(page.getByRole("alert")).toContainText("题目配置有误，暂不判分");
  await expect(page.getByText("回答正确")).toHaveCount(0);
  await expect(page.getByText("再理解一下")).toHaveCount(0);

  const attemptCount = await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const count = await new Promise<number>((resolve, reject) => {
      const transaction = db.transaction("attempts", "readonly");
      const countRequest = transaction.objectStore("attempts").count();
      countRequest.onsuccess = () => resolve(countRequest.result);
      countRequest.onerror = () => reject(countRequest.error);
    });
    db.close();
    return count;
  });
  expect(attemptCount).toBe(0);
});


test("multiple-choice practice collects several options and grades the exact set", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(async () => (await indexedDB.databases()).some(item => item.name === "StudyCore" && item.version === 20));
  await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction("questions", "readwrite");
      transaction.objectStore("questions").put({
        id: "e2e-multi-001",
        subject: "物理",
        chapter: "M6 多选题",
        title: "多选交互回归",
        stem: "下列哪些量是矢量？",
        type: "multiple_choice",
        options: [
          { id: "A", label: "A", content: "速度" },
          { id: "B", label: "B", content: "路程" },
          { id: "C", label: "C", content: "力" },
          { id: "D", label: "D", content: "时间" },
        ],
        answer: ["A", "C"],
        explanation: "速度和力既有大小又有方向。",
        difficulty: "中档",
        source: { kind: "user", label: "Playwright 原创回归样本" },
      });
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    db.close();
  });

  await page.reload();
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /多选交互回归/ }).click();
  await expect(page.getByText("可多选，请选出所有符合题意的选项")).toBeVisible();
  const options = page.locator(".option");
  await options.nth(0).click();
  await options.nth(2).click();
  await expect(options.nth(0)).toHaveClass(/selected/);
  await expect(options.nth(2)).toHaveClass(/selected/);
  await page.getByRole("button", { name: "提交答案" }).click();
  await expect(page.getByText("回答正确")).toBeVisible();
  await expect(page.getByText(/正确答案：A、C/)).toBeVisible();
});


test("true-false practice maps explicit option meanings to stable boolean tokens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(async () => (await indexedDB.databases()).some(item => item.name === "StudyCore" && item.version === 20));
  await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("questions", "readwrite");
      tx.objectStore("questions").put({
        id: "e2e-tf-001", subject: "物理", chapter: "M6 判断题",
        title: "判断题适配回归", stem: "物体所受合力为零时，加速度一定为零。",
        type: "true_false",
        options: [
          { id: "T", label: "A", content: "正确" },
          { id: "F", label: "B", content: "错误" },
        ],
        answer: ["T"], explanation: "由牛顿第二定律，合力为零时加速度为零。",
        difficulty: "基础", source: { kind: "user", label: "Playwright 原创回归样本" },
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });
  await page.reload();
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /判断题适配回归/ }).click();
  await page.getByRole("button", { name: /A.*正确/ }).click();
  await page.getByRole("button", { name: "提交答案" }).click();
  await expect(page.getByText("回答正确")).toBeVisible();
});

test("ambiguous true-false options fail closed and are not persisted", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(async () => (await indexedDB.databases()).some(item => item.name === "StudyCore" && item.version === 20));
  await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("questions", "readwrite");
      tx.objectStore("questions").put({
        id: "e2e-tf-ambiguous", subject: "物理", chapter: "M6 判断题",
        title: "含糊判断题回归", stem: "判断题选项没有明确语义。",
        type: "true_false",
        options: [
          { id: "A", label: "A", content: "选项一" },
          { id: "B", label: "B", content: "选项二" },
        ],
        answer: ["A"], explanation: "此题配置不明确。",
        difficulty: "基础", source: { kind: "user", label: "Playwright 原创回归样本" },
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });
  await page.reload();
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /含糊判断题回归/ }).click();
  await page.getByRole("button", { name: /A.*选项一/ }).click();
  await page.getByRole("button", { name: "提交答案" }).click();
  await expect(page.getByRole("alert")).toContainText("判断题选项配置不明确");
  await expect(page.getByText("回答正确")).toHaveCount(0);
  const attempts = await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const count = await new Promise<number>((resolve, reject) => {
      const tx = db.transaction("attempts", "readonly");
      const countRequest = tx.objectStore("attempts").count();
      countRequest.onsuccess = () => resolve(countRequest.result);
      countRequest.onerror = () => reject(countRequest.error);
    });
    db.close();
    return count;
  });
  expect(attempts).toBe(0);
});


test("rapid duplicate submit events persist exactly one attempt", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(async () => (await indexedDB.databases()).some(item => item.name === "StudyCore" && item.version === 20));
  await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("questions", "readwrite");
      tx.objectStore("questions").put({
        id: "e2e-submit-lock-001",
        subject: "物理",
        chapter: "M6 提交锁",
        title: "重复提交防护回归",
        stem: "物体所受合力为零时，加速度为多少？",
        type: "single_choice",
        options: [
          { id: "A", label: "A", content: "零" },
          { id: "B", label: "B", content: "不为零" },
        ],
        answer: ["A"],
        explanation: "由牛顿第二定律，合力为零时加速度为零。",
        difficulty: "基础",
        source: { kind: "user", label: "Playwright 原创回归样本" },
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });

  await page.reload();
  const nav = page.getByRole("navigation", { name: "主导航" });
  await nav.getByRole("button", { name: /题库/ }).click();
  await page.getByRole("button", { name: /重复提交防护回归/ }).click();
  await page.getByRole("button", { name: /A.*零/ }).click();

  await page.getByRole("button", { name: "提交答案" }).evaluate(element => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await expect(page.getByText("回答正确")).toBeVisible();

  const savedAttempts = await page.evaluate(async () => {
    const request = indexedDB.open("StudyCore", 20);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const records = await new Promise<Array<{ questionId: string }>>((resolve, reject) => {
      const tx = db.transaction("attempts", "readonly");
      const getAll = tx.objectStore("attempts").getAll();
      getAll.onsuccess = () => resolve(getAll.result as Array<{ questionId: string }>);
      getAll.onerror = () => reject(getAll.error);
    });
    db.close();
    return records.filter(record => record.questionId === "e2e-submit-lock-001").length;
  });
  expect(savedAttempts).toBe(1);
});
