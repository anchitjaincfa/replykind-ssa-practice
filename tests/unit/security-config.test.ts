import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type VercelConfig = { headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }> };

describe("deployment security policy", () => {
  it("denies network submission, forms, objects, and framing on every route", () => {
    const config = JSON.parse(readFileSync(new URL("../../vercel.json", import.meta.url), "utf8")) as VercelConfig;
    const globalRule = config.headers?.find(({ source }) => source === "/(.*)");
    const csp = globalRule?.headers.find(({ key }) => key.toLowerCase() === "content-security-policy")?.value;
    expect(csp, "global Content-Security-Policy header").toBeTruthy();
    expect(csp).toMatch(/(?:^|;)\s*connect-src\s+'none'\s*(?:;|$)/);
    expect(csp).toMatch(/(?:^|;)\s*form-action\s+'none'\s*(?:;|$)/);
    expect(csp).toMatch(/(?:^|;)\s*object-src\s+'none'\s*(?:;|$)/);
    expect(csp).toMatch(/(?:^|;)\s*frame-ancestors\s+'none'\s*(?:;|$)/);
  });
});
