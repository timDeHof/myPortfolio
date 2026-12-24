import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { queryClient } from "../../src/lib/query-client";
import { routeTree } from "../../src/routeTree.gen";
import { githubAPI } from "../../src/services/api/github";
import { GitHubAPIError } from "../../src/types/github";

vi.mock("../../src/components/layout/navbar", () => ({ Navbar: () => null }));
vi.mock("../../src/components/layout/footer", () => ({ Footer: () => null }));
vi.mock("../../src/pages/about-page", () => ({ AboutPage: () => <p>about page</p> }));
vi.mock("../../src/services/api/github", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/services/api/github")>();
  return { ...actual, githubAPI: { ...actual.githubAPI, fetchContents: vi.fn() } };
});

function renderAbout() {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/about"] }),
  });
  render(<RouterProvider router={router} />);
}

afterEach(() => {
  queryClient.clear();
  vi.mocked(githubAPI.fetchContents).mockReset();
});

describe("about route when portfolio data is unavailable", () => {
  // The query client retries after 1s, 2s and 4s, so waiting for the query to
  // settle leaves the page blank for about 7s
  it("renders while a rejected request is still being retried", async () => {
    vi.mocked(githubAPI.fetchContents).mockRejectedValue(new GitHubAPIError(401, "Unauthorized", "/portfolio.json"));
    renderAbout();

    expect(await screen.findByText("about page", {}, { timeout: 2500 })).toBeInTheDocument();
  });

  it("renders while a request never responds", async () => {
    vi.mocked(githubAPI.fetchContents).mockReturnValue(new Promise(() => {}));
    renderAbout();

    expect(await screen.findByText("about page", {}, { timeout: 2500 })).toBeInTheDocument();
  });
});
