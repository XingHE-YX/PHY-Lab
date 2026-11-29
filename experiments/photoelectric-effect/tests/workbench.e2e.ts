import { expect, test, type Page } from "@playwright/test";

const route = "/#/experiments/photoelectric-effect";
const read = (page: Page, key: string) =>
  page.locator('[data-readout="' + key + '"]');
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const slider = (page: Page, name: string) =>
  page.getByRole("slider", { name, exact: true });
const tab = (page: Page, name: string) =>
  page.getByRole("tab", { name, exact: true });
const frequency = (page: Page) => slider(page, "入射光频率 f");
const intensity = (page: Page) => slider(page, "相对光强");
const reverse = (page: Page) => slider(page, "反向电压 Uᵣ");

async function open(page: Page) {
  await page.goto(route);
  await expect(
    page.getByRole("heading", { name: "光电效应", exact: true }),
  ).toBeVisible();
}

test("the catalog opens the tube and the stopping shortcut suppresses collection only", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("光电");
  await page.getByRole("link", { name: /光电效应/ }).click();
  await expect(read(page, "current")).toHaveText("3.679 μA");
  await expect(read(page, "stopping")).toHaveText("1.034 V");
  const tube = page.locator(".tube-scene");
  const curve = page.locator('[data-chart="current"]');
  await expect(tube.locator(".arrival").first()).toBeVisible();
  const before = await tube.getAttribute("data-current");
  await expect(curve).toHaveAttribute("data-current", before!);
  await button(page, "到遏止电压").click();
  await expect(reverse(page)).toHaveValue("1.034");
  await expect(read(page, "current")).toHaveText("0.000 μA");
  await expect(curve).toHaveAttribute("data-current", "0");
  await expect(tube).toHaveAttribute("data-status", "stopped");
  await expect(tube.locator(".arrival")).toHaveCount(0);
  await expect(tube.locator(".returned").first()).toBeVisible();
  await reverse(page).press("ArrowLeft");
  await expect(tube).toHaveAttribute("data-status", "collected");
  await expect(tube.locator(".arrival").first()).toBeVisible();
});

test("below and at cutoff, bright light gives zero collected current", async ({
  page,
}) => {
  await open(page);
  await intensity(page).press("End");
  await reverse(page).press("Home");
  await tab(page, "初动能与频率").click();
  const chart = page.locator('[data-chart="energy"]');
  await button(page, "截止以下").click();
  await expect(read(page, "cutoff")).toHaveText("550 THz");
  await expect(read(page, "current")).toHaveText("0.000 μA");
  await expect(read(page, "kinetic")).toHaveText("—");
  await expect(page.locator(".electron")).toHaveCount(0);
  await expect(chart.locator(".marker")).toHaveCount(0);
  await button(page, "到截止频率").click();
  await expect(chart).toHaveAttribute("data-frequency", "550");
  await expect(chart).toHaveAttribute("data-energy", "0");
  await expect(read(page, "current")).toHaveText("0.000 μA");
  await expect(button(page, "到遏止电压")).toBeDisabled();
  await frequency(page).press("ArrowRight");
  await expect(chart).toHaveAttribute("data-frequency", "551");
  await expect(read(page, "kinetic")).toHaveText("0.004 eV");
  expect(parseFloat(await read(page, "current").innerText())).toBeGreaterThan(
    0,
  );
  await expect(page.locator(".arrival").first()).toBeVisible();
});

test("metal switching, Millikan logging, energy well and explore scenarios work together", async ({
  page,
}) => {
  await open(page);
  // Switch to Zinc: 800 THz is below Zinc's 880 THz cutoff
  await page.locator('[data-metal="zinc"]').click();
  await expect(read(page, "cutoff")).toHaveText("880 THz");
  await expect(read(page, "current")).toHaveText("0.000 μA");

  // Switch to Energy well tab and swap back to Sodium via metal table
  await tab(page, "能级跃迁").click();
  await expect(page.locator(".well-diagram")).toBeVisible();
  await page.locator('[data-metal-row="sodium"]').click();
  await expect(read(page, "cutoff")).toHaveText("550 THz");

  // Log a point on Energy vs frequency plot
  await tab(page, "初动能与频率").click();
  await page.locator('[data-action="log-sample"]').click();
  await expect(page.locator('[data-sample="800"]')).toHaveCount(1);

  // Load Explore scenario
  await tab(page, "探索").click();
  await page.locator('[data-explore="doubleIntensity"]').click();
  await expect(intensity(page)).toHaveValue("100");
  await expect(read(page, "stopping")).toHaveText("1.034 V");
  await expect(page.locator(".formula .katex")).toBeVisible();
});

test("pinning a reference separates the effects of irradiance and frequency", async ({
  page,
}) => {
  await open(page);
  await reverse(page).press("Home");
  await button(page, "将当前曲线设为参照").click();
  const chart = page.locator('[data-chart="current"]');
  const reference = chart.locator(".trace.reference");
  const trace = await reference.getAttribute("points");
  await expect(read(page, "reference")).toHaveText("800 THz · 50%");
  await expect(read(page, "current")).toHaveText("6.000 μA");
  await intensity(page).press("End");
  await expect(read(page, "current")).toHaveText("12.000 μA");
  await expect(read(page, "stopping")).toHaveText("1.034 V");
  await expect(reference).toHaveAttribute("points", trace!);
  await frequency(page).press("End");
  await expect(read(page, "stopping")).toHaveText("2.275 V");
  await expect(read(page, "current")).toHaveText("8.727 μA");
  await expect(reference).toHaveAttribute("points", trace!);
  await intensity(page).press("Home");
  await expect(read(page, "current")).toHaveText("0.000 μA");
  await expect(page.locator(".tube-scene")).toHaveAttribute(
    "data-status",
    "dark",
  );
  await expect(read(page, "stopping")).toHaveText("2.275 V");
});

test("chart drags set the actual controls, and settings and view restore on reload", async ({
  page,
}) => {
  await open(page);
  await button(page, "将当前曲线设为参照").click();
  const chart = page.locator('[data-chart="current"]');
  const chartBox = (await chart.locator(".chart-hit").boundingBox())!;
  const y = chartBox.y + chartBox.height * 0.45;
  await page.mouse.move(chartBox.x + chartBox.width * 0.3, y);
  await page.mouse.down();
  await page.mouse.move(chartBox.x + chartBox.width * 0.6, y, { steps: 6 });
  await page.mouse.up();
  const value = await chart.getAttribute("data-voltage");
  expect(Number(value)).toBeCloseTo(1.44, 2);
  await expect(reverse(page)).toHaveValue(value!);
  await expect(read(page, "current")).toHaveText("0.000 μA");

  await tab(page, "初动能与频率").click();
  const energy = page.locator('[data-chart="energy"]');
  const energyBox = (await energy.locator(".chart-hit").boundingBox())!;
  await page.mouse.click(energyBox.x + energyBox.width * 0.1, energyBox.y + 30);
  const f = await energy.getAttribute("data-frequency");
  expect(Number(f)).toBeLessThan(550);
  await expect(frequency(page)).toHaveValue(f!);
  await page.reload();
  await expect(tab(page, "初动能与频率")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(frequency(page)).toHaveValue(f!);
  await expect(reverse(page)).toHaveValue(value!);
  await tab(page, "光电流与电压").click();
  await expect(read(page, "reference")).toHaveText("800 THz · 50%");
  await button(page, "重置实验").click();
  await expect(frequency(page)).toHaveValue("800");
  await expect(reverse(page)).toHaveValue("0.4");
  await expect(read(page, "reference")).toHaveText("800 THz · 25%");
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
]) {
  test(
    "all views fit " +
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
      for (const english of [false, true]) {
        if (english) await button(page, "切换语言").click();
        await expect(
          page.getByRole("heading", {
            name: english ? "Photoelectric effect" : "光电效应",
            exact: true,
          }),
        ).toBeVisible();
        for (const theme of ["light", "dark"]) {
          await expect(page.locator("html")).toHaveAttribute(
            "data-theme",
            theme,
          );
          for (const view of english
            ? ["I–U curve", "Kₘₐₓ–f curve", "Energy well"]
            : ["光电流与电压", "初动能与频率", "能级跃迁"]) {
            await tab(page, view).click();
            await expect(page.locator(".formula .katex")).toBeVisible();
            const nodes = page.locator(
              ".heading, .panel-heading, .workbench, .workbench .panel, .metal-bar, .parameters, .tools, .presets, .scene, .layer-controls, .meter, .readouts, .plot, .comparison, .well-panel, .formula, phy-math [part='formula']",
            );
            const overflow = await nodes.evaluateAll((nodes) =>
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
          }
          await button(page, english ? "Toggle theme" : "切换明暗").click();
        }
      }
      const help = button(page, "Model & controls");
      await help.press("Enter");
      await expect(page.getByRole("dialog")).toContainText(
        "fewer photons per second",
      );
      await page.keyboard.press("Escape");
      await expect(help).toBeFocused();
    },
  );
}

test("first visit works offline and a stopped current survives offline reload", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await button(page, "设置").click();
  await page.getByRole("tab", { name: "缓存设置", exact: true }).click();
  await expect(page.getByText("✓ 可离线使用", { exact: true })).toBeVisible();
  await button(page, "关闭").click();
  await context.setOffline(true);
  await open(page);
  await button(page, "到遏止电压").click();
  await expect(read(page, "current")).toHaveText("0.000 μA");
  await page.reload();
  await expect(read(page, "current")).toHaveText("0.000 μA");
  await expect(page.locator(".tube-scene")).toHaveAttribute(
    "data-status",
    "stopped",
  );
});
