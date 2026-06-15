import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOTS = "/tmp/quizbit-shots";
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const allErrors = [];

async function runFlow(label, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

  const shot = (n) => page.screenshot({ path: `${SHOTS}/${label}-${n}.png` });

  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.getByText("Play now").waitFor({ timeout: 10000 });
  await shot("home");

  await page.getByText("Play now").click();
  await page.getByText("Surprise Me").waitFor({ timeout: 8000 });
  await page.getByText("Surprise Me").click();
  await page.getByText("Classic Run").waitFor({ timeout: 8000 });
  await page.getByText("Classic Run").click();

  await page.locator('[data-testid="answer"]').first().waitFor({ timeout: 8000 });
  // find a question that has a code block for the screenshot
  for (let t = 0; t < 6; t++) {
    if (await page.locator("pre code.code-block").count()) break;
    // answer correctly is unknown; just wait through one to get a code question
    await page.waitForTimeout(300);
    if (await page.locator("pre code.code-block").count()) break;
    const a = page.locator('[data-testid="answer"]:not([disabled])');
    if (await a.count()) await a.first().click();
    await page.waitForTimeout(1700);
    if (await page.getByText("Play again").count()) break;
  }
  await page.waitForTimeout(300);
  await shot("question");

  // play to the end
  for (let i = 0; i < 16; i++) {
    if (await page.getByText("Play again").count()) break;
    const a = page.locator('[data-testid="answer"]:not([disabled])');
    if (await a.count()) await a.nth(0).click();
    await page.waitForTimeout(1700);
  }
  await page.getByText("Play again").waitFor({ timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  await shot("results");

  console.log(`[${label}] errors:`, errors.length ? errors : "none");
  allErrors.push(...errors);
  await page.close();
}

await runFlow("desktop", { width: 1280, height: 920 });
await runFlow("mobile", { width: 390, height: 844 });

await browser.close();
console.log("TOTAL ERRORS:", allErrors.length);
