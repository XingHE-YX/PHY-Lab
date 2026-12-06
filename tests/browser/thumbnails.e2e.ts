import { expect, test } from "@playwright/test";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import type {
  Catalog,
  ExperimentManifest,
} from "../../src/infra/platform/types";
import { settingsPage } from "./helpers/settings";

const dist = join(import.meta.dirname, "../../dist");
test("themed thumbnails follow system and manual themes offline while fixed thumbnails do not switch", async ({
  page,
  context,
}) => {
  const original = await readFile(join(dist, "catalog.json"), "utf8");
  const catalog = JSON.parse(original) as Catalog;
  const [themed, fixed] = catalog.experiments.filter(
    (entry) => typeof entry.thumbnail === "object",
  );
  if (!themed || !fixed || typeof themed.thumbnail !== "object")
    throw new Error("This fixture requires two themed thumbnails");

  const thumbnails = themed.thumbnail;
  const themedManifest = JSON.parse(
    await readFile(join(dist, themed.manifest.slice(1)), "utf8"),
  ) as ExperimentManifest;
  const originalFixed = JSON.parse(
    await readFile(join(dist, fixed.manifest.slice(1)), "utf8"),
  ) as ExperimentManifest;
  if (typeof originalFixed.thumbnail !== "object")
    throw new Error("The fixed fixture needs an existing light thumbnail");

  const fixedThumbnail = originalFixed.thumbnail.light;
  const fixedBuildId = "fixed-thumbnail-test";
  const prefix = `/experiments/${fixed.id}/${fixed.version}/${fixedBuildId}/`;
  const directory = join(dist, prefix.slice(1));
  try {
    await mkdir(directory, { recursive: true });
    const manifest = {
      ...originalFixed,
      buildId: fixedBuildId,
      thumbnail: fixedThumbnail,
    };
    await writeFile(join(directory, "manifest.json"), JSON.stringify(manifest));
    fixed.thumbnail = fixedThumbnail;
    fixed.manifest = prefix + "manifest.json";
    catalog.revision = fixedBuildId;
    await writeFile(join(dist, "catalog.json"), JSON.stringify(catalog));
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto("/");
    const image = page.locator(
      `.card[href="#/experiments/${themed.id}"] .thumb`,
    );
    const fixedImage = page.locator(
      `.card[href="#/experiments/${fixed.id}"] .thumb`,
    );
    await expect(image).toHaveAttribute("src", thumbnails.light);
    await expect(fixedImage).toHaveAttribute("src", fixedThumbnail);
    await settingsPage(page, "cache");
    await expect(page.getByText("✓ 可离线使用", { exact: true })).toBeVisible();
    const cached = await page.evaluate(
      async ({ id, buildId, thumbnails }) => {
        const name = (await caches.keys()).find((name) =>
          name.endsWith(`experiment:${id}:${buildId}`),
        );
        if (!name) return false;
        const cache = await caches.open(name);
        return (
          Boolean(await cache.match(thumbnails.light)) &&
          Boolean(await cache.match(thumbnails.dark))
        );
      },
      { id: themed.id, buildId: themedManifest.buildId, thumbnails },
    );
    expect(cached).toBe(true);
    await page.keyboard.press("Escape");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(image).toHaveAttribute("src", thumbnails.dark);
    await expect(fixedImage).toHaveAttribute("src", fixedThumbnail);
    await context.setOffline(true);
    await page.reload();
    await expect(image).toHaveAttribute("src", thumbnails.dark);
    await expect
      .poll(() =>
        image.evaluate(
          (node) =>
            (node as HTMLImageElement).complete &&
            (node as HTMLImageElement).naturalWidth > 0,
        ),
      )
      .toBe(true);
    await page.getByRole("button", { name: "切换明暗", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(image).toHaveAttribute("src", thumbnails.light);
    await expect
      .poll(() =>
        image.evaluate(
          (node) =>
            (node as HTMLImageElement).complete &&
            (node as HTMLImageElement).naturalWidth > 0,
        ),
      )
      .toBe(true);
    await expect(fixedImage).toHaveAttribute("src", fixedThumbnail);
  } finally {
    await context.setOffline(false);
    await writeFile(join(dist, "catalog.json"), original);
    await rm(directory, { recursive: true, force: true });
  }
});

test("the five experiment covers load in both catalog themes", async ({
  page,
}) => {
  const ids = [
    "charged-particle-magnetic-field",
    "chladni-plate",
    "lc-oscillator",
    "mechanical-waves",
    "spring-oscillator",
  ];
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  for (const theme of ["light", "dark"]) {
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    for (const id of ids) {
      const image = page.locator(`.card[href="#/experiments/${id}"] .thumb`);
      await expect(image).toHaveAttribute(
        "src",
        new RegExp(`/thumbnail-${theme}\\.svg$`),
      );
      await expect
        .poll(() =>
          image.evaluate((node) => (node as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
    }
    if (theme === "light")
      await page.getByRole("button", { name: "切换明暗", exact: true }).click();
  }
});
