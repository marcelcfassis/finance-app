import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

// Sem globals no Vitest, o Testing Library não desmonta a tela sozinho.
afterEach(() => {
  cleanup();
});

describe("App", () => {
  it("shows the balance from the summary when logged in", async () => {
    localStorage.setItem("finance-app:token", "token-de-teste");
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) =>
        Promise.resolve({
          json: () =>
            Promise.resolve(
              url === "/api/summary"
                ? { income: 1000, expense: 400, balance: 600 }
                : [],
            ),
        }),
      ),
    );

    render(<App />);

    expect(await screen.findByText(/6,00/)).toBeInTheDocument();
  });

  it("shows the login page when there is no token", () => {
    render(<App />);

    expect(screen.getByPlaceholderText("E-mail")).toBeInTheDocument();
    expect(screen.queryByText(/Saldo/)).not.toBeInTheDocument();
  });
});
