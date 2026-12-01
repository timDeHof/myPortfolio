import { expect, test } from "@playwright/test";

import { contrastRatio } from "./contrast";

// The footer is ink in both themes, so its hover background must not come
// from the theme, or the accent text loses contrast in one of them
for (const theme of ["light", "dark"]) {
  test(`footer Back to top keeps 4.5:1 contrast on hover in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem("portfolio-storage", JSON.stringify({ state: { theme: t }, version: 0 })), theme);
    await page.emulateMedia({ colorScheme: theme as "light" | "dark" });
    await page.goto("/");

    const backToTop = page.locator("footer .back-to-top");
    await backToTop.scrollIntoViewIfNeeded();
    await backToTop.hover();
    // The hover colors fade in over 300ms, so measure once the transitions finish
    await backToTop.evaluate(async (element) => {
      await new Promise(requestAnimationFrame);
      await Promise.all(element.getAnimations().map(animation => animation.finished));
    });

    const ratio = await backToTop.evaluate(contrastRatio, "footer");

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
}
