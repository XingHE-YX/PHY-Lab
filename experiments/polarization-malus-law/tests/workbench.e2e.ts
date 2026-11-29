import { expect, test, type Page } from "@playwright/test";

const route = "/#/experiments/polarization-malus-law";
const slider = (page: Page) =>
  page.getByRole("slider", { name: "检偏器角度 θ", exact: true });
const readout = (page: Page, key: string) =>
  page.locator('[data-readout="' + key + '"]');

async function open(page: Page) {
  await page.goto(route);
  await expect(
    page.getByRole("heading", { name: "偏振与马吕斯定律", exact: true }),
  ).toBeVisible();
}

test("the catalog opens the experiment and the three landmark angles synchronize the bench, screen and curve", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("马吕斯");
  await page.getByRole("link", { name: /偏振与马吕斯定律/ }).click();
  await expect(readout(page, "intensity")).toHaveText("50.00%");

  const bench = page.locator(".optical-path");
  const plot = page.locator(".curve");
  const marker = plot.locator(".curve-marker");
  const points = [];
  for (const [angle, label, amplitude, ratio] of [
    [0, /两轴平行/, "1.000", 1],
    [45, /两轴成 45°/, "0.707", 0.5],
    [90, /两轴垂直/, "0.000", 0],
  ] as const) {
    const comparison = page.getByRole("button", { name: label });
    await comparison.click();
    await expect(comparison).toHaveAttribute("aria-pressed", "true");
    await expect(slider(page)).toHaveValue(String(angle));
    await expect(readout(page, "intensity")).toHaveText(
      (100 * ratio).toFixed(2) + "%",
    );
    await expect(readout(page, "amplitude")).toHaveText(amplitude);
    await expect(bench.locator("[data-analyzer-axis]")).toHaveAttribute(
      "transform",
      "rotate(" + angle + ")",
    );
    await expect(bench).toHaveAttribute("data-angle", String(angle));
    await expect(plot).toHaveAttribute("data-angle", String(angle));
    const brightness = await bench
      .locator(".transmitted-spot")
      .getAttribute("opacity");
    expect(Number(brightness)).toBeCloseTo(ratio, 14);
    await expect(plot).toHaveAttribute("data-intensity", brightness!);
    points.push({
      x: Number(await marker.getAttribute("cx")),
      y: Number(await marker.getAttribute("cy")),
    });
  }
  expect(points[0].x).toBeLessThan(points[1].x);
  expect(points[1].x).toBeLessThan(points[2].x);
  expect(points[0].y).toBeLessThan(points[1].y);
  expect(points[1].y).toBeCloseTo((points[0].y + points[2].y) / 2, 10);
});

test("dragging the analyzer rotates from its existing angle and saves the resulting observation", async ({
  page,
}) => {
  await open(page);
  const hit = page.locator(".analyzer-hit");
  const [top, right] = await hit.evaluate((element: SVGCircleElement) => {
    const x = element.cx.baseVal.value;
    const y = element.cy.baseVal.value;
    const radius = element.r.baseVal.value - 9;
    const matrix = element.getScreenCTM()!;
    return [
      [x, y - radius],
      [x + radius, y],
    ].map(([x, y]) => {
      const point = new DOMPoint(x, y).matrixTransform(matrix);
      return { x: point.x, y: point.y };
    });
  });
  await page.mouse.move(top.x, top.y);
  await page.mouse.down();
  await expect(readout(page, "angle")).toHaveText("45°");
  await page.mouse.move(right.x, right.y, { steps: 12 });
  await page.mouse.up();
  await expect(slider(page)).toHaveValue("135");
  await expect(page.locator(".curve")).toHaveAttribute("data-angle", "135");
  await expect(readout(page, "intensity")).toHaveText("50.00%");
  await page.reload();
  await expect(readout(page, "angle")).toHaveText("135°");
});

test("three-polarizer paradox, curve logging, vector projection and explore scenarios work together", async ({
  page,
}) => {
  await open(page);

  // Record a sample point on the Malus curve
  await page.locator('[data-action="record-sample"]').click();
  await expect(page.locator('[data-sample="45"]')).toHaveCount(1);

  // Enable middle polarizer P2 and verify 0° -> 45° -> 90° restores 25%
  await page.getByRole("button", { name: /两轴垂直/ }).click();
  await expect(readout(page, "intensity")).toHaveText("0.00%");
  await page
    .getByRole("checkbox", { name: "插入中间偏振片 P₂", exact: true })
    .check();
  await expect(readout(page, "intensity")).toHaveText("25.00%");
  await expect(readout(page, "amplitude")).toHaveText("0.500");
  await expect(page.locator("[data-middle-axis='45']")).toHaveCount(1);

  // Switch to electric-field vector projection tab
  await page.getByRole("tab", { name: "电场矢量分解", exact: true }).click();
  await expect(page.locator(".vector-diagram")).toBeVisible();
  await expect(page.locator(".stage-table tbody tr")).toHaveCount(3);

  // Load curated scenario from Explore tab
  await page.getByRole("tab", { name: "探索", exact: true }).click();
  await page.locator('[data-explore="unpolarizedCascade"]').click();
  await expect(readout(page, "angle")).toHaveText("45°");
  await expect(readout(page, "intensity")).toHaveText("25.00%");
  await expect(page.locator(".formula .katex")).toBeVisible();
});

test("keyboard reaches both range limits and reset restores the initial comparison", async ({
  page,
}) => {
  await open(page);
  const angle = slider(page);
  await angle.press("End");
  await expect(readout(page, "angle")).toHaveText("180°");
  await expect(readout(page, "intensity")).toHaveText("100.00%");
  await angle.press("ArrowLeft");
  await expect(readout(page, "angle")).toHaveText("179°");
  await expect(readout(page, "intensity")).toHaveText("99.97%");
  await angle.press("Home");
  await expect(readout(page, "angle")).toHaveText("0°");
  await expect(readout(page, "intensity")).toHaveText("100.00%");
  await page.getByRole("button", { name: "重置实验", exact: true }).click();
  await expect(angle).toHaveValue("45");
  await expect(readout(page, "intensity")).toHaveText("50.00%");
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
      const areas = page.locator(
        ".heading, .workbench, .workbench .panel, .source-bar, .controls, .comparisons, .tools, .stage, .layer-controls, .readouts, .angle-shortcuts, .chart-wrap, .vector-panel, .formula, phy-math [part='formula']",
      );
      for (const english of [false, true]) {
        if (english)
          await page
            .getByRole("button", { name: "切换语言", exact: true })
            .click();
        await expect(
          page.getByRole("heading", {
            name: english ? "Polarization and Malus’s law" : "偏振与马吕斯定律",
            exact: true,
          }),
        ).toBeVisible();
        for (const theme of ["light", "dark"]) {
          await expect(page.locator("html")).toHaveAttribute(
            "data-theme",
            theme,
          );
          await expect(page.locator(".formula .katex")).toBeVisible();
          const overflowing = await areas.evaluateAll((areas) =>
            areas.flatMap((area) => {
              const rect = area.getBoundingClientRect();
              return rect.bottom > innerHeight + 1 ||
                rect.right > innerWidth + 1 ||
                rect.top < 0 ||
                rect.left < 0 ||
                area.scrollHeight > area.clientHeight + 1 ||
                area.scrollWidth > area.clientWidth + 1
                ? [String(area.className)]
                : [];
            }),
          );
          expect(overflowing).toEqual([]);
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
      await expect(
        page.getByRole("dialog", { name: "Model & controls" }),
      ).toContainText("I₀ is measured after the first polarizer");
      await page.keyboard.press("Escape");
      await expect(help).toBeFocused();
    },
  );
}

test("the experiment first opens offline after caching the catalog and restores its angle offline", async ({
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
  await page.getByRole("button", { name: /两轴垂直/ }).click();
  await expect(readout(page, "intensity")).toHaveText("0.00%");
  await page.reload();
  await expect(readout(page, "angle")).toHaveText("90°");
  await expect(page.locator(".curve")).toHaveAttribute("data-intensity", "0");
});
