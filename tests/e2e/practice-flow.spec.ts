import { expect, test, type BrowserContext, type Download, type Page } from "@playwright/test";

const appOrigin = new URL(process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:4173").origin;
const fixedNow = new Date("2026-10-16T12:00:00Z");
const blockedRequests = new WeakMap<BrowserContext, string[]>();

test.beforeEach(async ({ context, page }) => {
  const blocked: string[] = [];
  blockedRequests.set(context, blocked);
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === appOrigin && request.method() === "GET") {
      await route.continue();
      return;
    }
    blocked.push(`${request.method()} ${request.url()}`);
    await route.abort("blockedbyclient");
  });
  await page.clock.setFixedTime(fixedNow);
});

test.afterEach(async ({ context }) => {
  expect(blockedRequests.get(context) ?? [], "The browser attempted a non-GET or off-origin request").toEqual([]);
});

async function downloadText(download: Download) {
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}

async function expectNamedControls(page: Page) {
  const unnamed = await page.locator("button, input, textarea, select, a[href]").evaluateAll((elements) =>
    elements
      .filter((element) => {
        if (element instanceof HTMLInputElement && element.type === "hidden") return false;
        const ariaLabel = element.getAttribute("aria-label")?.trim();
        const labelledBy = element.getAttribute("aria-labelledby")?.split(/\s+/).filter(Boolean) ?? [];
        const validLabelledBy = labelledBy.length > 0 && labelledBy.every((id) => document.getElementById(id)?.textContent?.trim());
        const labelled = element.id && document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
        const wrapsLabel = Boolean(element.closest("label"));
        const text = element.textContent?.trim();
        const title = element.getAttribute("title")?.trim();
        return !(ariaLabel || validLabelledBy || labelled || wrapsLabel || text || title);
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

async function confirmNotice(page: Page) {
  await page.getByLabel("I matched this date to the original notice.").check();
  await expect(page.getByText("Estimated appeal window", { exact: true })).toBeVisible();
  await page.getByLabel("I understand these are estimates, not guaranteed deadlines.").check();
}

async function reachBuild(page: Page, role: "recipient" | "representative" | "helper" = "recipient") {
  await enterPractice(page);
  await confirmNotice(page);
  await page.getByTestId("continue").click();
  await page.getByTestId(`role-${role}`).click();
  await page.getByTestId("continue").click();
  await expect(page.getByTestId("action-reconsideration")).toBeVisible();
}

async function reachReview(page: Page, role: "recipient" | "representative" | "helper" = "recipient") {
  await reachBuild(page, role);
  await page.getByTestId("continue").click();
  await expect(page.getByText("SAMPLE—PRACTICE, DO NOT MAIL").first()).toBeVisible();
}

async function completeChecklist(page: Page) {
  for (const label of [
    "Dates match the original notice",
    "Amounts match the evidence",
    "Requested actions are complete",
    "Every listed attachment is present",
  ]) {
    await page.getByLabel(label).check();
  }
  await page.getByTestId("signer-check").check();
}

test("loads a labelled workspace with the deployed privacy policy", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  const response = await page.goto("/");
  expect(response).not.toBeNull();
  expect(await response?.headerValue("content-security-policy")).toContain("connect-src 'none'");
  expect(await response?.headerValue("x-robots-tag")).toContain("noindex");
  expect(await response?.headerValue("referrer-policy")).toBe("no-referrer");
  await expect(page).toHaveTitle(/ReplyKind.*SSA Reply Practice/i);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByText("Synthetic data only.", { exact: false })).toBeVisible();
  await expect(page.getByTestId("start-practice")).toBeVisible();
  await expectNamedControls(page);
  expect(errors).toEqual([]);
});

test("completes the guarded helper rehearsal and erases local state", async ({ page }) => {
  await reachReview(page, "helper");
  await completeChecklist(page);
  await page.getByTestId("continue").click();

  await expect(page.getByTestId("simulate-file")).toBeDisabled();
  await page.getByTestId("practice-tripwire").check();
  await expect(page.getByTestId("simulate-file")).toBeEnabled();
  await page.getByTestId("simulate-file").click();
  await expect(page.getByTestId("success-receipt")).toContainText("NOT PROOF OF FILING");
  await expect(page.getByText("Nothing was transmitted to SSA", { exact: false }).first()).toBeVisible();
  await expectNamedControls(page);

  await page.getByRole("button", { name: "Return to Today" }).click();
  await page.getByTestId("erase-data").click();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith("replykind:")))).toEqual([]);
  await expect(page.getByText("Practice data erased")).toBeVisible();
});

test("keeps financial notes out of local drafts and generated downloads", async ({ page }) => {
  await enterPractice(page);
  await confirmNotice(page);

  const calendarDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download generic 60-day reminder/ }).click();
  const calendar = await downloadText(await calendarDownload);
  expect(calendar).toContain("DTSTART;VALUE=DATE:20261207");
  expect(calendar).toContain("Practice reminder only");

  await page.getByTestId("continue").click();
  await page.getByTestId("role-recipient").click();
  await page.getByTestId("continue").click();
  await page.getByLabel("Income").fill("987654");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("987654");
  await page.getByTestId("continue").click();

  const packetDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download SAMPLE packet/ }).click();
  const packet = await downloadText(await packetDownload);
  expect(packet).toContain("SAMPLE—PRACTICE, DO NOT MAIL");
  expect(packet).not.toContain("987654");
});

test("blocks SSI and expired-window cases from advancing", async ({ page }) => {
  await enterPractice(page);
  await page.getByTestId("ssi-route-out").click();
  await page.getByLabel("I matched this date to the original notice.").check();
  await expect(page.getByText("Time-sensitive route", { exact: true })).toBeVisible();
  await expect(page.getByTestId("continue")).toBeDisabled();

  await page.reload();
  await page.clock.setFixedTime(new Date("2026-12-08T12:00:00Z"));
  await page.getByTestId("start-practice").click();
  await page.getByLabel("I matched this date to the original notice.").check();
  await expect(page.getByText("The estimated window has passed", { exact: true })).toBeVisible();
  await expect(page.getByTestId("continue")).toBeDisabled();
});

test("blocks a fixture explanation that conflicts with selected paths", async ({ page }) => {
  await reachBuild(page);
  await page.getByLabel(/lower sample repayment rate/i).check();
  await expect(page.getByText("Plan conflict", { exact: true })).toBeVisible();
  await expect(page.getByTestId("continue")).toBeDisabled();
  await page.getByTestId("action-repayment").locator("input").check();
  await expect(page.getByTestId("continue")).toBeEnabled();
});

test("renders the review packet as a valid PDF", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "PDF output is a Chromium capability");
  await reachReview(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText("SAMPLE—PRACTICE, DO NOT MAIL").first()).toBeVisible();
  const pdf = await page.pdf({ format: "A4", printBackground: true });
  expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  expect(pdf.byteLength).toBeGreaterThan(1_000);
});
