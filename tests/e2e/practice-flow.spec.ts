import { expect, test, type Page } from "@playwright/test";

const appOrigin = new URL(process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:4173").origin;

async function expectNamedControls(page: Page) {
  const unnamed = await page.locator("button, input, textarea, select, a[href]").evaluateAll((elements) =>
    elements
      .filter((element) => {
        if (element instanceof HTMLInputElement && element.type === "hidden") return false;
        const aria = element.getAttribute("aria-label") || element.getAttribute("aria-labelledby");
        const labelled = element.id && document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
        const wrapsLabel = Boolean(element.closest("label"));
        const text = element.textContent?.trim();
        const title = element.getAttribute("title");
        return !(aria || labelled || wrapsLabel || text || title);
      })
      .map((element) => element.outerHTML),
  );
  expect(unnamed, `Interactive controls without an accessible name:\n${unnamed.join("\n")}`).toEqual([]);
}

async function enterPractice(page: Page) {
  await page.goto("/");
  await page.getByTestId("start-practice").click();
  await expect(page.getByTestId("step-heading")).toContainText("notice says");
}

test("loads a calm, labelled practice workspace without runtime errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");
  await expect(page).toHaveTitle(/ReplyKind.*SSA Reply Practice/i);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByText("Synthetic data only.", { exact: false })).toBeVisible();
  await expect(page.getByTestId("start-practice")).toBeVisible();
  await expectNamedControls(page);
  expect(errors).toEqual([]);
});

test("completes the guarded helper rehearsal and creates only a local receipt", async ({ page }) => {
  const unexpectedRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.origin !== appOrigin) unexpectedRequests.push(`${request.method()} ${request.url()}`);
  });

  await enterPractice(page);
  await page.getByLabel("I matched this date to the original notice.").check();
  await expect(page.getByText("Estimated appeal window", { exact: true })).toBeVisible();
  await page.getByLabel("I understand these are estimates, not guaranteed deadlines.").check();
  await page.getByTestId("continue").click();

  await page.getByTestId("role-helper").click();
  await page.getByTestId("continue").click();
  await expect(page.getByTestId("action-reconsideration")).toBeVisible();
  await page.getByTestId("continue").click();

  for (const label of [
    "Dates match the original notice",
    "Amounts match the evidence",
    "Requested actions are complete",
    "Every listed attachment is present",
  ]) {
    await page.getByLabel(label).check();
  }
  await page.getByTestId("signer-check").check();
  await page.getByTestId("continue").click();

  await expect(page.getByTestId("simulate-file")).toBeDisabled();
  await page.getByTestId("practice-tripwire").check();
  await expect(page.getByTestId("simulate-file")).toBeEnabled();
  await page.getByTestId("simulate-file").click();
  await expect(page.getByTestId("success-receipt")).toContainText("NOT PROOF OF FILING");
  await expect(page.getByText("Nothing was transmitted to SSA", { exact: false })).toBeVisible();
  await expectNamedControls(page);
  expect(unexpectedRequests).toEqual([]);
});

test("renders printable content as a valid PDF", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "PDF output is a Chromium capability");
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ format: "A4", printBackground: true });
  expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  expect(pdf.byteLength).toBeGreaterThan(1_000);
});
