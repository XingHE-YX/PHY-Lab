import { expect, test, type Page } from "@playwright/test";

const route = "/#/experiments/gas-processes-heat-engine";
const read = (page: Page, key: string) =>
  page.locator('[data-readout="' + key + '"]');
const progress = (page: Page) =>
  page.getByRole("slider", { name: "循环进度", exact: true });
const stage = (page: Page, index: number) =>
  page.locator('[data-stage="' + index + '"]');
const play = (page: Page) =>
  page.getByRole("button", { name: "播放循环", exact: true });

async function open(page: Page) {
  await page.goto(route);
  await expect(
    page.getByRole("heading", { name: "气体过程与热机循环", exact: true }),
  ).toBeVisible();
}

test("piston, P–V point and energy readouts stay synchronized on all four stages", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("热机循环");
  await page.getByRole("link", { name: /气体过程与热机循环/ }).click();
  const piston = page.locator(".piston");
  const chart = page.locator(".pv-chart");
  const flows = [
    { contact: "hot", work: 1, heat: 1, internal: 0 },
    { contact: "insulated", work: 1, heat: 0, internal: -1 },
    { contact: "cold", work: -1, heat: -1, internal: 0 },
    { contact: "insulated", work: -1, heat: 0, internal: 1 },
  ];
  for (const [index, { contact, work, heat, internal }] of flows.entries()) {
    await stage(page, index).click();
    const initial = Number(await piston.getAttribute("data-volume"));
    await progress(page).press("PageUp");
    await expect(piston.locator(".thermal-flow")).toHaveAttribute(
      "data-contact",
      contact,
    );
    await expect(piston.locator(".work-flow")).toHaveAttribute(
      "data-flow",
      work === 1 ? "out" : "in",
    );
    const volume = await chart.getAttribute("data-volume");
    expect(Math.sign(Number(volume) - initial)).toBe(work);
    await expect(piston).toHaveAttribute("data-volume", volume!);
    for (const [field, sign] of [
      ["stage-work", work],
      ["stage-heat", heat],
      ["stage-u", internal],
    ] as const) {
      expect(Math.sign(parseFloat(await read(page, field).innerText()))).toBe(
        sign,
      );
    }
  }
});

test("drag is limited to the current stage and restores its exact observation", async ({
  page,
}) => {
  await open(page);
  const handle = page.locator(".piston-hit");
  const box = (await handle.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 10, { steps: 7 });
  await page.mouse.up();
  const plot = page.locator(".pv-chart");
  const volume = Number(await plot.getAttribute("data-volume"));
  expect(volume).toBeGreaterThan(10);
  expect(volume).toBeLessThan(20);
  await expect(read(page, "stage-heat")).toHaveText(
    await read(page, "stage-work").innerText(),
  );
  await page.reload();
  await expect(plot).toHaveAttribute("data-volume", String(volume));
  await expect(play(page)).toBeVisible();
});

test("cycling returns to A, reveals net work and efficiency, and resets when a condition changes", async ({
  page,
}) => {
  await open(page);
  const initial = await read(page, "pressure").innerText();
  await expect(read(page, "efficiency")).toHaveText("—");
  await progress(page).press("End");
  await expect(page.locator(".phase")).toHaveText("循环完成");
  await expect(page.locator(".cycle-area")).toBeVisible();
  await expect(read(page, "volume")).toHaveText("10.00 L");
  await expect(read(page, "pressure")).toHaveText(initial);
  await expect(read(page, "heat-in")).toHaveText("3.46 kJ");
  await expect(read(page, "heat-out")).toHaveText("1.73 kJ");
  await expect(read(page, "net-work")).toHaveText("1.73 kJ");
  await expect(read(page, "efficiency")).toHaveText("50.0%");
  await page
    .getByRole("slider", { name: "高温热源 Tₕ", exact: true })
    .press("End");
  await expect(read(page, "progress")).toHaveText("0.0%");
  await expect(page.locator(".cycle-area")).toHaveCount(0);
  await expect(read(page, "temperature")).toHaveText("700.0 K");
  await progress(page).press("End");
  await expect(read(page, "efficiency")).toHaveText("57.1%");
});

test("multi-cycle switching, T–S diagram, energy ledger and explore presets work together", async ({
  page,
}) => {
  await open(page);
  // Switch to T-S diagram and verify SVG renders
  await page.getByRole("tab", { name: "T–S 图", exact: true }).click();
  await expect(page.locator(".ts-chart")).toBeVisible();

  // Switch to Energy flow ledger and click stage 2
  await page.getByRole("tab", { name: "能流账本", exact: true }).click();
  await expect(page.locator(".sankey-bar")).toBeVisible();
  await page.locator(".ledger-row").nth(2).click();
  await expect(page.locator(".phase")).toContainText("C → D");

  // Switch to Otto cycle and complete loop
  await page.locator('[data-cycle="otto"]').click();
  await page.getByRole("tab", { name: "P–V 图", exact: true }).click();
  await progress(page).press("End");
  await expect(read(page, "efficiency")).toHaveText("37.0%");

  // Load Explore scenario
  await page.getByRole("tab", { name: "探索", exact: true }).click();
  await page.locator('[data-explore="highTemp"]').click();
  await expect(read(page, "efficiency")).toHaveText("57.1%");
  await expect(page.locator(".formula .katex")).toBeVisible();
});

test("half-speed playback can pause, resume and stop after one full loop", async ({
  page,
}) => {
  await page.clock.install();
  await open(page);
  await page.getByRole("checkbox", { name: "半速", exact: true }).check();
  await play(page).click();
  await page.clock.runFor(700);
  const pause = page.getByRole("button", { name: "暂停", exact: true });
  await pause.click();
  const position = parseFloat(await read(page, "progress").innerText());
  expect(position).toBeGreaterThan(2);
  expect(position).toBeLessThan(4);
  await page.clock.runFor(1000);
  expect(parseFloat(await read(page, "progress").innerText())).toBe(position);
  await page.getByRole("checkbox", { name: "半速", exact: true }).uncheck();
  await play(page).click();
  await page.clock.runFor(14500);
  await expect(read(page, "efficiency")).toHaveText("50.0%");
  await expect(play(page)).toBeVisible();
  await page.getByRole("button", { name: "回到起点", exact: true }).click();
  await expect(read(page, "progress")).toHaveText("0.0%");
  await expect(read(page, "net-work")).toHaveText("0.00 kJ");
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
]) {
  test(
    "the workbench fits " +
      viewport.width +
      "×" +
      viewport.height +
      " in both languages and themes",
    async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({
        colorScheme: "light",
        reducedMotion: "reduce",
      });
      await open(page);
      await progress(page).press("End");
      for (const english of [false, true]) {
        if (english)
          await page
            .getByRole("button", { name: "切换语言", exact: true })
            .click();
        await expect(
          page.getByRole("heading", {
            name: english
              ? "Gas processes and heat engines"
              : "气体过程与热机循环",
            exact: true,
          }),
        ).toBeVisible();
        for (const theme of ["light", "dark"]) {
          await expect(page.locator("html")).toHaveAttribute(
            "data-theme",
            theme,
          );
          const areas = page.locator(
            ".heading, .workbench, .workbench .panel, .mode-bar, .parameters, .stages, .tools, .scene, .layer-controls, .state-readouts, .playback, .plot-wrap, .summary, .energy-panel, .formula, phy-math [part='formula']",
          );
          await expect(page.locator(".formula .katex")).toBeVisible();
          const overflow = await areas.evaluateAll((nodes) =>
            nodes
              .filter((node) => {
                const rect = node.getBoundingClientRect();
                return (
                  rect.bottom > innerHeight + 1 ||
                  rect.right > innerWidth + 1 ||
                  rect.top < 0 ||
                  rect.left < 0 ||
                  node.scrollHeight > node.clientHeight + 1 ||
                  node.scrollWidth > node.clientWidth + 1
                );
              })
              .map((node) => node.className),
          );
          expect(overflow).toEqual([]);
          await page
            .getByRole("button", {
              name: english ? "Toggle theme" : "切换明暗",
              exact: true,
            })
            .click();
        }
      }
      const help = page.getByRole("button", {
        name: "Model & controls",
        exact: true,
      });
      await help.press("Enter");
      await expect(page.getByRole("dialog")).toContainText(
        "The stage readouts accumulate",
      );
      await page.keyboard.press("Escape");
      await expect(help).toBeFocused();
    },
  );
}

test("first visit works offline and preserves a completed cycle with half speed enabled", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "设置", exact: true }).click();
  await page.getByRole("tab", { name: "缓存设置", exact: true }).click();
  await expect(page.getByText("✓ 可离线使用", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "关闭", exact: true }).click();
  await context.setOffline(true);
  await open(page);
  await page.getByRole("checkbox", { name: "半速", exact: true }).check();
  await progress(page).press("End");
  await page.reload();
  await expect(read(page, "efficiency")).toHaveText("50.0%");
  await expect(
    page.getByRole("checkbox", { name: "半速", exact: true }),
  ).toBeChecked();
  await expect(play(page)).toBeVisible();
});
