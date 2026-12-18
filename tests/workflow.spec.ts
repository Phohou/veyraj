import { test, expect } from "@playwright/test";
import JSZip from "jszip";
import { randomUUID } from "node:crypto";
test("create, review, discover, track, return and delete", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 250));
  });
  const email = "user" + randomUUID() + "@example.test",
    password = randomUUID();
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.goto("/");
  await click("Get started free");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await click("Create account");
  const doc = await page.context().newPage();
  await doc.setContent("<p>Alex Example PDF</p>");
  const upload = page.locator("input[type=file]");
  await upload.setInputFiles({
    name: "test.pdf",
    mimeType: "application/pdf",
    buffer: await doc.pdf(),
  });
  await doc.close();
  await expect(page.locator("textarea")).toHaveValue(/Alex Example PDF/, {
    timeout: 20000,
  });
  const zip = new JSZip();
  zip.file(
    "word/document.xml",
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Alex Example DOCX</w:t></w:r></w:p></w:body></w:document>',
  );
  await upload.setInputFiles({
    name: "test.docx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: await zip.generateAsync({ type: "nodebuffer" }),
  });
  await expect(page.locator("textarea")).toHaveValue(/Alex Example DOCX/, {
    timeout: 15000,
  });
  await page.locator("input[type=file]").setInputFiles({
    name: "resume.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(
      "Alex Test\nalex@example.test\nEducation\nBS Computer Science, May 2027\nTECHNICAL SKILLS: Python, SQL, Java, AI, React, DuckDB\nSelected Projects: Built a search tool\nWork History\nAI Intern\n• Indexed 500 documents",
    ),
  });
  await expect(page.locator("textarea")).toHaveValue(/Alex Test/);
  await click("Analyze resume");
  await expect(
    page.getByRole("textbox", { name: "Skills", exact: true }),
  ).toHaveValue(/DuckDB/);
  await expect(
    page.getByRole("textbox", { name: "Projects", exact: true }),
  ).toHaveValue("Built a search tool");
  await expect(
    page.getByRole("textbox", { name: "Internships", exact: true }),
  ).toHaveValue(/Indexed 500 documents/);
  await expect(page.getByLabel("Graduation date")).toHaveValue("May 2027");
  await page.getByText("Compare with original resume text").click();
  await expect(page.locator(".resume-source .copy")).toContainText(
    "alex@example.test",
  );
  await page
    .getByRole("textbox", { name: "Projects", exact: true })
    .fill("Edited project");
  await click("1 Resume");
  await click("Return to my edits");
  await expect(
    page.getByRole("textbox", { name: "Projects", exact: true }),
  ).toHaveValue("Edited project");
  await page.getByLabel("Name", { exact: true }).fill("Alex Student");
  await click("Continue");
  await page
    .getByLabel("Titles", { exact: true })
    .fill("Software Engineer, AI engineer");
  await click("Continue");
  await click("Save profile");
  await expect(page.getByText("Hello, Alex")).toBeVisible();
  const nav = async (name: string) => {
    if (!(await page.locator("aside").isVisible())) await click("Menu");
    await page
      .locator("aside")
      .getByRole("button", { name, exact: true })
      .click();
  };
  await nav("Discover Jobs");
  const link = page.locator("a").filter({ hasText: "Apply" }).first();
  if (await link.isVisible()) {
    await expect(link).toHaveAttribute("href", /^https:/);
    await page
      .context()
      .route(/^https:\/\//, (route) =>
        route.fulfill({ body: "External application page" }),
      );
    const popup = page.waitForEvent("popup");
    await link.click();
    await (await popup).close();
    await click("Save job");
    await expect(
      page.getByRole("button", { name: "Saved", exact: true }).first(),
    ).toBeVisible();
  }
  await nav("AI Job Search");
  await click("Find remote jobs");
  await click("Search jobs");
  await expect(page.getByText(/Saved response/)).toBeVisible();
  await nav("Applications");
  if (await page.locator("table").count())
    await expect(
      page.getByRole("combobox", { name: "Application stage" }).first(),
    ).toHaveValue("Interested");
  await click("Add application");
  await page
    .getByLabel("Company", { exact: true })
    .first()
    .fill("Synthetic HQ");
  await page.getByLabel("Title", { exact: true }).first().fill("Analyst");
  await click("Save application");
  await expect(
    page.getByLabel("Select Analyst", { exact: true }),
  ).toBeVisible();
  await click("Board");
  await page
    .getByText("Synthetic HQ · Analyst")
    .dragTo(page.locator('[data-stage="Preparing Application"]'));
  await expect(
    page.locator('[data-stage="Preparing Application"] button'),
  ).toHaveText("Synthetic HQ · Analyst");
  await click("Table");
  const stageField = page
    .getByRole("row")
    .filter({ has: page.getByLabel("Select Analyst", { exact: true }) })
    .locator("select");
  page.once("dialog", (dialog) => dialog.dismiss());
  await stageField.selectOption("Applied");
  await expect(stageField).toHaveValue("Preparing Application");
  page.once("dialog", (dialog) => dialog.accept());
  await stageField.selectOption("Applied");
  await expect(stageField).toHaveValue("Applied");
  await click("Calendar");
  await click("Analytics");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of [
      "Dashboard",
      "Discover Jobs",
      "AI Job Search",
      "Best Matches",
      "Hidden Gems",
      "Remote Work",
      "Recruiters",
      "Applications",
      "Resume Studio",
      "Interview Prep",
      "Notifications",
      "Settings",
      "Admin",
    ]) {
      if (
        name === "Admin" &&
        !(await page
          .locator("aside button")
          .filter({ hasText: "Admin" })
          .count())
      )
        continue;
      await nav(name);
      await expect(page.locator(".top strong")).toHaveText(name);
      await page.waitForTimeout(130);
      await page.screenshot({ path: ".local/" + width + name + ".png" });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth),
          name,
        )
        .toBeLessThanOrEqual(width + 1);
    }
  }
  await nav("Sign out");
  await click("Sign in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await click("Sign in");
  await nav("Applications");
  await expect(
    page.getByLabel("Select Analyst", { exact: true }),
  ).toBeVisible();
  await nav("Settings");
  page.once("dialog", (d) => d.accept());
  await click("Delete account");
  await expect(page.getByText("Get started free")).toBeVisible();
  await page.screenshot({ path: ".local/mobile.png" });
  expect(errors).toEqual([]);
});
