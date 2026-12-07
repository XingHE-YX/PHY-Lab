import { expect, test } from "@playwright/test";
import type { Catalog } from "../../src/infra/platform/types";
import { setWorkbenchLocale, settingsPage } from "./helpers/settings";

test("Japanese catalog and workbenches retain their language through navigation and offline reload", async ({
  page,
  context,
}) => {
  test.setTimeout(90000);
  const response = await page.request.get("/catalog.json");
  expect(response.ok()).toBe(true);
  const { experiments } = (await response.json()) as Catalog;
  expect(experiments.length).toBeGreaterThanOrEqual(17);

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const appearance = await settingsPage(page, "appearance");
  await appearance
    .getByRole("combobox", { name: "切换语言" })
    .selectOption("ja");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tab", { name: "すべての実験" })).toBeVisible();

  for (const { id, title, description, tags } of experiments) {
    await test.step(id, async () => {
      expect(title.ja).toBeTruthy();
      expect(description.ja).toBeTruthy();
      expect(tags.ja?.length).toBeGreaterThan(0);
      const card = page.locator(`.card[href="#/experiments/${id}"]`);
      await expect(card.getByRole("heading")).toHaveText(title.ja!);
      await expect(card.locator(".description")).toHaveText(description.ja!);
      await expect(card.locator(".tag")).toHaveText(tags.ja!);
      await card.click();
      const heading = page.getByRole("heading", {
        name: title.ja!,
        exact: true,
      });
      await expect(heading).toBeVisible();
      const help = page.getByRole("button", {
        name: /^モデル(の説明|と操作|と導出)$/,
      });
      await expect(help).toBeInViewport();
      await help.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainText(/[ぁ-んァ-ヶ]{2,}/);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await page.getByRole("link", { name: "実験一覧に戻る" }).click();
    });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("searchbox").fill("ローレンツ力");
  await expect(page.locator(".card")).toHaveCount(1);
  await page.locator(".card").click();
  await expect(
    page.getByRole("heading", { name: "磁場中の荷電粒子", exact: true }),
  ).toBeVisible();
  await setWorkbenchLocale(page, "zh-CN");
  await expect(
    page.getByRole("heading", { name: "带电粒子在磁场中的运动" }),
  ).toBeVisible();
  await setWorkbenchLocale(page, "en");
  await expect(
    page.getByRole("heading", { name: "Charged particle in a magnetic field" }),
  ).toBeVisible();
  await setWorkbenchLocale(page, "ja");
  await page.getByRole("button", { name: "設定", exact: true }).click();
  await page.getByRole("tab", { name: "キャッシュ設定" }).click();
  await expect(page.getByText("✓ オフラインで利用できます")).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(
    page.getByRole("heading", { name: "磁場中の荷電粒子" }),
  ).toBeVisible();
});
