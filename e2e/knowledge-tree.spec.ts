import { expect, test } from "@playwright/test";

test("knowledge tree creates chapters and points, links questions, and persists offline data", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "主导航" });
  await nav.getByRole("button", { name: "学习" }).click();
  const manager = page.getByRole("region", { name: "知识树管理" });

  await manager.getByRole("button", { name: "物理", exact: true }).click();
  await manager.getByRole("button", { name: "添加章节" }).click();
  await manager.getByRole("textbox", { name: "节点名称" }).fill("力学基础");
  await manager.getByRole("button", { name: "保存节点" }).click();
  await expect(manager.getByRole("button", { name: "力学基础", exact: true })).toBeVisible();

  await manager.getByRole("button", { name: "添加知识点到 力学基础" }).click();
  await manager.getByRole("textbox", { name: "节点名称" }).fill("力的合成");
  await manager.getByRole("textbox", { name: "节点说明" }).fill("平行四边形定则与合力计算");
  await manager.getByRole("button", { name: "保存节点" }).click();
  await manager.getByRole("button", { name: "力的合成", exact: true }).click();

  const questionLink = manager.getByRole("checkbox", { name: "关联题目：共点力平衡" });
  await expect(questionLink).toBeVisible();
  await questionLink.check();
  await expect(manager.getByText("题目关联已保存到本机。")).toBeVisible();
  await expect(manager.getByText("1 道关联题")).toBeVisible();

  const layout = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);

  await page.reload();
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "学习" }).click();
  const reloaded = page.getByRole("region", { name: "知识树管理" });
  await reloaded.getByRole("button", { name: "物理", exact: true }).click();
  await reloaded.getByRole("button", { name: "力的合成", exact: true }).click();
  await expect(reloaded.getByRole("checkbox", { name: "关联题目：共点力平衡" })).toBeChecked();
  await expect(reloaded.getByText("平行四边形定则与合力计算")).toBeVisible();
});

test("knowledge tree prevents deleting chapters with children and fits 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "主导航" }).getByRole("button", { name: "学习" }).click();
  const manager = page.getByRole("region", { name: "知识树管理" });
  await manager.getByRole("button", { name: "物理", exact: true }).click();
  await manager.getByRole("button", { name: "添加章节" }).click();
  await manager.getByRole("textbox", { name: "节点名称" }).fill("测试章节");
  await manager.getByRole("button", { name: "保存节点" }).click();
  await manager.getByRole("button", { name: "添加知识点到 测试章节" }).click();
  await manager.getByRole("textbox", { name: "节点名称" }).fill("测试知识点");
  await manager.getByRole("button", { name: "保存节点" }).click();
  await manager.getByRole("button", { name: "删除 测试章节" }).click();
  await expect(manager.getByRole("alert")).toContainText("仍有子节点或关联题目");
  const layout = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
});
