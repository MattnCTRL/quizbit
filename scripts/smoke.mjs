import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOTS = "/tmp/quizbit-shots";
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const allErrors = [];

async function run(label, viewport) {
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

  // Settings modal (pace)
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByText("Pace").first().waitFor({ timeout: 5000 });
  await page.getByText("Learning").click();
  await shot("settings");
  await page.keyboard.press("Escape").catch(() => {});
  await page.mouse.click(5, 5); // click backdrop to close
  await page.waitForTimeout(300);

  // Auth modal
  await page.getByRole("button", { name: "Log in" }).first().click();
  await page.getByText("Welcome back").waitFor({ timeout: 5000 });
  await page.getByRole("button", { name: "Sign up" }).click();
  await page.getByText("Create your player account").waitFor({ timeout: 5000 });
  await shot("auth");
  await page.mouse.click(5, 5);
  await page.waitForTimeout(300);

  // Play a game
  await page.getByText("Play now").click();
  await page.getByText("Surprise Me").waitFor({ timeout: 8000 });
  await page.getByText("Surprise Me").click();
  await page.getByText("Classic Run").waitFor({ timeout: 8000 });
  await page.getByText("Classic Run").click();
  await page.locator('[data-testid="answer"]').first().waitFor({ timeout: 8000 });
  await page.waitForTimeout(300);
  await shot("question");

  let sawContinue = false;
  for (let i = 0; i < 70; i++) {
    if (await page.getByText("Play again").count()) break;
    const ans = page.locator('[data-testid="answer"]:not([disabled])');
    const cont = page.locator('[data-testid="continue"]');
    if (await ans.count()) {
      await ans.nth(0).click(); // first option (mix of right/wrong)
      await page.waitForTimeout(250);
    } else if (await cont.count()) {
      if (!sawContinue) {
        sawContinue = true;
        await shot("reveal");
      }
      await cont.first().click(); // manual advance
      await page.waitForTimeout(200);
    } else {
      await page.waitForTimeout(300);
    }
  }

  await page.getByText("Play again").waitFor({ timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  await shot("results");

  // Leaderboard
  const lb = page.getByText("Leaderboard").first();
  if (await lb.count()) {
    await lb.click();
    await page.waitForTimeout(1200);
    await shot("leaderboard");
  }

  console.log(`[${label}] sawContinue=${sawContinue} errors:`, errors.length ? errors : "none");
  allErrors.push(...errors);
  await page.close();
}

await run("desktop", { width: 1280, height: 940 });
await run("mobile", { width: 390, height: 844 });
await browser.close();
console.log("TOTAL ERRORS:", allErrors.length);
