import { expect, type Page } from "@playwright/test";
import type { Locale } from "../../../src/infra/platform/types";

export async function setWorkbenchLocale(page: Page, locale: Locale) {
  const html = page.locator("html");
  const language = page.getByRole("button", {
    name: /^(切换语言|Switch language|言語を切り替え)$/,
  });
  for (let attempt = 0; attempt < 3; attempt++) {
    if ((await html.getAttribute("lang")) === locale) return;
    await language.click();
  }
  await expect(html).toHaveAttribute("lang", locale);
}

export type SettingsPage = "appearance" | "cache" | "about" | "experiment";
export async function settingsPage(page: Page, target: SettingsPage) {
  const dialog = page.getByRole("dialog", { name: /^(设置|Settings)$/ });
  if (!(await dialog.isVisible()))
    await page
      .getByRole("button", { name: /^(设置|Settings)$/, exact: true })
      .click();
  const names = {
    appearance: /^(外观|Appearance)$/,
    cache: /^(缓存设置|Cache settings)$/,
    about: /^(关于|About)$/,
    experiment: /^(实验设置|Experiment settings)$/,
  };
  await dialog.getByRole("tab", { name: names[target] }).click();
  return dialog;
}
