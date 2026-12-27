import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("ログインして記事を投稿できる", async ({ page }) => {
  const title = `E2E-${randomUUID()}`;
  let postId: number | undefined;

  // ① ログインする
  await page.goto("/sign_in");
  await page.getByLabel("メールアドレス").fill(process.env.TEST_EMAIL!);
  await page.getByLabel("パスワード").fill(process.env.TEST_PASSWORD!);
  await page.getByRole("button", { name: "ログイン" }).click();
  await expect(page).toHaveURL("/admin/posts");

  try {
    // ② 記事を書く
    await page.goto("/admin/posts/new");
    await page.getByLabel("タイトル").fill(title);
    await page.getByLabel("本文").fill("テスト用の本文です");
    await page.getByLabel("サムネイル画像").setInputFiles({
      name: "thumbnail.png",
      mimeType: "image/png",
      buffer: await page.screenshot(),
    });
    await expect(page.getByAltText("サムネイルプレビュー")).toBeVisible();

    // ③ 保存する
    const created = page.waitForResponse(
      (res) =>
        res.url().endsWith("/api/admin/posts") &&
        res.request().method() === "POST",
    );
    await page.getByRole("button", { name: "保存" }).click();
    const response = await created;
    postId = (await response.json()).id;
    await expect(page.getByText("保存しました")).toBeVisible();

    // ④ 一覧に出たか確かめる
    await page.goto("/admin/posts");
    await expect(page.getByRole("link", { name: title })).toBeVisible();
  } finally {
    // ⑤ 片付ける
    if (postId !== undefined) {
      const deleted = await page.request.delete(`/api/admin/posts/${postId}`);
      expect(deleted.ok()).toBeTruthy();
    }
  }
});