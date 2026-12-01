import { expect, test } from "@playwright/test";

import { contrastRatio } from "./contrast";

for (const theme of ["light", "dark"]) {
  test(`the 404 page's Go home link has 4.5:1 contrast in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem("portfolio-storage", JSON.stringify({ state: { theme: t }, version: 0 })), theme);
    await page.emulateMedia({ colorScheme: theme as "light" | "dark" });
    await page.goto("/not-a-page");

    const ratio = await page.getByRole("link", { name: "Go home" }).evaluate(contrastRatio, "body");

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
}
