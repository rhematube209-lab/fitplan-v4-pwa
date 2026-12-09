import { expect, test } from "@playwright/test";

// Minimal 1x1 PNG buffer for photo upload testing
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

test.describe("FITPLAN full-stack user journeys", () => {
  test("Today dashboard, meal logging, nutrition calculation, edit & delete", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Today", exact: true })
    ).toBeVisible();

    const keepV4 = page.getByRole("button", { name: /Keep V4 Plan/i });
    if (await keepV4.isVisible()) {
      await keepV4.click();
    }

    await page.getByTestId("quick-fab").click();
    await page.getByRole("menuitem", { name: /Meal/i }).click();

    await page.getByLabel("Select food item").selectOption("soraa-soya-powder");
    await page.getByRole("button", { name: "Add" }).click();
    await page.getByRole("button", { name: "Save meal" }).click();

    await expect(page.getByText(/Soraa soya powder/i).first()).toBeVisible();
    await expect(page.getByText(/243/).first()).toBeVisible();

    await page.getByRole("button", { name: /Duplicate Soraa/i }).first().click();
    await expect(page.getByText(/486/).first()).toBeVisible();
    await page.getByRole("button", { name: /Delete Soraa/i }).first().click();
    await expect(page.getByText(/243/).first()).toBeVisible();
    // Verify recent food chip shows up in + Meal
    await page.getByTestId("quick-fab").click();
    await page.getByRole("menuitem", { name: /Meal/i }).click();
    await expect(
      page.getByRole("button", { name: /\+ Soraa soya powder/i })
    ).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();
  });

  test("Onboarding wizard calculates BMR/TDEE estimates and applies custom targets", async ({
    page,
  }) => {
    await page.goto("/onboarding");
    await expect(
      page.getByRole("heading", { name: /Personalize FITPLAN/i })
    ).toBeVisible();

    await page.getByPlaceholder("Your name").fill("Tamer");
    await page.getByRole("button", { name: /Continue to Schedule/i }).click();
    await page.getByRole("button", { name: /Review Targets/i }).click();
    await expect(page.getByText(/Estimated BMR/i)).toBeVisible();
    await expect(page.getByText(/Estimated TDEE/i)).toBeVisible();

    await page.getByRole("button", { name: /Save & Start FITPLAN/i }).click();
    await expect(page).toHaveURL("/");
  });

  test("Active workout mode persists across page reload and records PRs", async ({
    page,
  }) => {
    await page.goto("/workout");
    await expect(
      page.getByRole("heading", { name: "Workout", exact: true })
    ).toBeVisible();

    await page.getByRole("button", { name: "Exercise Library" }).click();
    await expect(page.getByText(/Showing 122 of 122 exercises/i)).toBeVisible();
    await page.getByLabel("Filter by muscle group").selectOption("Chest");
    await expect(page.getByText(/Showing 10 of 122 exercises/i)).toBeVisible();
    await page.getByLabel("Filter by muscle group").selectOption("All");
    await expect(page.getByText(/Showing 122 of 122 exercises/i)).toBeVisible();

    const categoryGroup = page.getByRole("group", {
      name: "Filter by workout category",
    });
    await expect(categoryGroup).toBeVisible();

    await categoryGroup.getByRole("button", { name: /Upper A/i }).click();
    await expect(page.getByText(/Machine chest press/i).first()).toBeVisible();

    await categoryGroup.getByRole("button", { name: /Lower A/i }).click();
    await expect(page.getByText(/Leg press/i).first()).toBeVisible();

    await categoryGroup.getByRole("button", { name: /Push\/Pull Mix/i }).click();
    await expect(page.getByText(/Barbell bench press/i).first()).toBeVisible();

    await categoryGroup.getByRole("button", { name: /Cardio/i }).click();
    await expect(page.getByText(/Incline treadmill walking/i).first()).toBeVisible();

    await categoryGroup.getByRole("button", { name: /Upper B/i }).click();
    await expect(page.getByText(/Dumbbell bench press/i).first()).toBeVisible();

    await categoryGroup.getByRole("button", { name: /Lower B/i }).click();
    await expect(page.getByText(/Goblet squat/i).first()).toBeVisible();

    await categoryGroup.getByRole("button", { name: /^All$/i }).click();
    await expect(page.getByText(/Showing 122 of 122 exercises/i)).toBeVisible();

    await page.getByPlaceholder(/Search exercises/i).fill("Leg press");
    await expect(page.getByText("Leg press").first()).toBeVisible();
    const legImg = page.locator('img[alt*="Leg press"]').first();
    await expect(legImg).toBeVisible();
    expect(
      await legImg.evaluate((el: HTMLImageElement) => el.naturalWidth)
    ).toBeGreaterThan(0);
    const shortVideoLink = page.getByRole("link", { name: /Short Video/i }).first();
    await expect(shortVideoLink).toHaveAttribute(
      "href",
      /^https:\/\/www\.youtube\.com\/shorts\//
    );
    await page.getByRole("button", { name: /Form guide/i }).first().click();
    await expect(page.getByText(/How to perform/i)).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();

    await page.getByPlaceholder(/Search exercises/i).fill("Cable chest fly");
    await expect(page.getByText("Cable chest fly").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Add Cable chest fly to weekly routine" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Add to weekly plan" })
    ).toBeVisible();
    await page.getByLabel("Select training day").selectOption("3");
    await page.getByRole("button", { name: /Add to Thu/i }).click();
    await expect(page.getByText(/Added Cable chest fly to Thu/i)).toBeVisible();

    await page.getByPlaceholder(/Search exercises/i).fill("");

    await page.getByRole("button", { name: "Weekly Plan" }).click();
    await page.getByRole("tab", { name: "Thu" }).click();
    await expect(page.getByText(/Cable chest fly/i).first()).toBeVisible();

    // Switch Plan: pick 6-Day Push / Pull / Legs (A/B) at Advanced level
    await page.getByRole("button", { name: "Switch Plan" }).click();
    const levelGroup = page.getByRole("group", {
      name: "Customize plan experience level",
    });
    await levelGroup.getByRole("button", { name: "Advanced" }).click();
    await page
      .getByRole("button", { name: /6-Day Push \/ Pull \/ Legs/i })
      .click();
    await page
      .getByRole("button", { name: /Apply 6-Day Push \/ Pull \/ Legs \(A\/B\) \(Advanced\)/i })
      .click();
    await expect(page.getByText(/6-day program/i)).toBeVisible();
    await page.getByRole("tab", { name: "Mon" }).click();
    await expect(page.getByRole("heading", { name: "Push A" })).toBeVisible();
    await expect(page.getByText(/4 × 6–10/).first()).toBeVisible();

    // Switch Plan: 5-Day PPL + Upper / Lower has mid-week Rest on Thursday
    await page.getByRole("button", { name: "Switch Plan" }).click();
    await page
      .getByRole("group", { name: "Customize plan experience level" })
      .getByRole("button", { name: "Beginner" })
      .click();
    await page
      .getByRole("button", { name: /5-Day PPL \+ Upper \/ Lower/i })
      .click();
    await page
      .getByRole("button", { name: /Apply 5-Day PPL \+ Upper \/ Lower \(Beginner\)/i })
      .click();
    await page.getByRole("tab", { name: "Thu" }).click();
    await expect(
      page.getByRole("heading", { name: "Rest", exact: true })
    ).toBeVisible();

    // Restore V4 Balanced split and continue Monday routine tests
    await page.getByRole("button", { name: "Reset V4 split" }).click();
    await page.getByRole("tab", { name: "Mon" }).click();

    // Clicking an exercise in Weekly Plan opens the form photos & short video card
    await page.getByRole("button", { name: /Inspect Machine chest press/i }).click();
    const modalImg = page
      .getByRole("dialog")
      .locator('img[alt*="Machine chest press"]')
      .first();
    await expect(modalImg).toBeVisible();
    await expect(
      page.getByRole("dialog").getByRole("link", { name: /Watch Short Form Video/i })
    ).toHaveAttribute("href", /^https:\/\/www\.youtube\.com\/shorts\//);
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();

    // Edit Monday routine and + Add an exercise from the Exercise Library picker
    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.getByText(/Exercises \(7\)/i)).toBeVisible();
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await page.getByLabel("Filter muscle to add").selectOption("Chest");
    await page.getByLabel("Choose exercise to add").selectOption("barbell-bench-press");
    await page.getByRole("button", { name: "Add Exercise" }).click();
    await expect(page.getByText(/Exercises \(8\)/i)).toBeVisible();
    await page.getByRole("button", { name: "Save routine" }).click();
    const addedRow = page.getByRole("button", {
      name: /Inspect Barbell bench press/i,
    });
    await expect(addedRow).toBeVisible();
    await addedRow.click();
    await expect(
      page
        .getByRole("dialog")
        .locator('img[alt*="Barbell bench press"]')
        .first()
    ).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();

    await page.getByRole("button", { name: /Start Active Mode/i }).click();
    await expect(page).toHaveURL(/\/workout\/active/);

    // Verify exercise image thumbnail & video link appear beside the active workout exercise title
    const activeImg = page.locator('img[alt="Machine chest press"]').first();
    await expect(activeImg).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Watch Machine chest press short video/i })
    ).toHaveAttribute("href", /^https:\/\/www\.youtube\.com\/shorts\//);
    await page
      .getByRole("button", { name: /Inspect Machine chest press form photos/i })
      .click();
    await expect(
      page
        .getByRole("dialog")
        .locator('img[alt*="Machine chest press"]')
        .first()
    ).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();

    await page.setViewportSize({ width: 320, height: 844 });
    const activeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(activeOverflow).toBe(false);
    await page.setViewportSize({ width: 1280, height: 720 });

    const weightInput = page.locator('input[aria-label$="set 1 weight"]').first();
    await weightInput.fill("70");
    await page.locator('button[aria-label="Complete set 1"]').first().click();

    await page.reload();
    await expect(
      page.locator('input[aria-label$="set 1 weight"]').first()
    ).toHaveValue("70");

    await page.getByRole("button", { name: "Finish" }).click();
    await expect(page.getByText("Workout Saved")).toBeVisible();

    await page.goto("/workout");
    await page.getByRole("button", { name: "Strength Stats" }).click();
    await expect(page.getByText(/70 kg/i).first()).toBeVisible();

    // Verify quick log (+ Workout) auto-suggests previous weight (70 kg)
    await page.getByTestId("quick-fab").click();
    await page.getByRole("menuitem", { name: /Workout/i }).click();
    await page
      .getByLabel("Exercise library picker")
      .selectOption("Machine chest press");
    await expect(page.getByLabel("Set 1 weight")).toHaveValue("70");
    await expect(page.getByText(/Suggested from previous/i)).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();

    // Verify starting Active Mode again pre-fills previous weight (70 kg), Fill last, Plate Calc & live PR badge
    await page.getByRole("button", { name: "Weekly Plan" }).click();
    await page.getByRole("tab", { name: "Mon" }).click();
    await page.getByRole("button", { name: /Start Active Mode/i }).click();
    await expect(
      page.locator('input[aria-label$="set 1 weight"]').first()
    ).toHaveValue("70");

    // Plate calculator check
    await page.getByRole("button", { name: "Open plate calculator" }).click();
    await page.getByLabel("Target total weight").fill("100");
    await expect(page.getByText(/2 × 20 kg/i)).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();

    // Clearing a set reveals Fill last weights; clicking it restores the previous weight
    const set2Weight = page.locator(
      'input[aria-label="Machine chest press set 2 weight"]'
    );
    await set2Weight.fill("");
    await page
      .getByRole("button", { name: /Fill last weights for Machine chest press/i })
      .click();
    await expect(set2Weight).toHaveValue("70");

    // Beat previous 70 kg best to trigger live New PR badge and Finish summary celebration
    await page.locator('input[aria-label$="set 1 weight"]').first().fill("75");
    await page.locator('button[aria-label="Complete set 1"]').first().click();
    await expect(page.getByText("New PR").first()).toBeVisible();
    await page.getByRole("button", { name: "Finish" }).click();
    await expect(page.getByText(/New Personal Records \(1\)/i)).toBeVisible();
  });

  test("Water, cross-midnight sleep, weight, body measurement, progress photo, calendar & reports", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "+500ml" }).click();
    await expect(page.getByText(/500 \/ 3,000 ml/i)).toBeVisible();

    await page.getByTestId("quick-fab").click();
    await page.getByRole("menuitem", { name: /Sleep/i }).click();
    const timeInputs = page.locator('input[type="time"]');
    await timeInputs.nth(0).fill("23:30");
    await timeInputs.nth(1).fill("07:00");
    await expect(page.getByText("7.5 h")).toBeVisible();
    await page.getByRole("button", { name: "Save sleep" }).click();
    await expect(page.getByText("7.5 h").first()).toBeVisible();

    // Log weight & body measurement
    await page.getByTestId("quick-fab").click();
    await page.getByRole("menuitem", { name: /Weight/i }).click();
    await page.getByRole("button", { name: "Save weight" }).click();

    await page.getByTestId("quick-fab").click();
    await page.getByRole("menuitem", { name: /Body Measurement/i }).click();
    await page.getByLabel(/Waist/i).fill("98.5");
    await page.getByRole("button", { name: "Save measurements" }).click();

    // Upload progress photo
    await page.getByTestId("quick-fab").click();
    await page.getByRole("menuitem", { name: /Progress Photo/i }).click();
    await page.locator('input[type="file"]').setInputFiles({
      name: "progress.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await page.getByRole("button", { name: "Save progress photo" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByText(/Progress photo saved/i)).toBeVisible();

    await page.goto("/progress");
    await expect(page.getByText(/Weight trend/i)).toBeVisible();
    await page.getByRole("tab", { name: "Measurements" }).click();
    await expect(page.getByText(/Waist 98.5 cm/i)).toBeVisible();
    await expect(
      page.locator('img[alt*="Front progress photo"]')
    ).toBeVisible();

    // Switch Weight trend card dropdown to Workout calendar and inspect missed/worked days
    await page
      .getByRole("button", { name: "Switch trend or workout calendar view" })
      .click();
    await page.getByRole("menuitem", { name: "Workout calendar" }).click();
    await expect(page.getByText(/Worked out:/i)).toBeVisible();
    await expect(page.getByText(/No workout:/i)).toBeVisible();

    const missedCell = page.locator('button[aria-label$="No workout"]').last();
    await missedCell.click();
    await expect(
      page.getByRole("dialog").getByText(/Didn't work out/i)
    ).toBeVisible();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Log workout for/i })
      .click();

    await page
      .getByLabel("Exercise library picker")
      .selectOption("Machine chest press");
    await page.getByLabel("Set 1 weight").fill("65");
    await page.getByRole("button", { name: "Save workout" }).click();

    const workedCell = page.locator('button[aria-label$="Worked out"]').first();
    await expect(workedCell).toBeVisible();
    await workedCell.click();
    await expect(
      page.getByRole("dialog").getByText(/Worked out · 1 session/i)
    ).toBeVisible();
    await expect(
      page.getByRole("dialog").getByText(/Machine chest press/i).first()
    ).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();

    await page.goto("/calendar");
    await expect(page.getByText(/500 ml water/i)).toBeVisible();
    await expect(page.getByText(/7.5 h/i).first()).toBeVisible();

    await page.goto("/reports");
    await expect(page.getByRole("heading", { name: "Reports" })).toBeVisible();

    await page.goto("/shopping");
    await expect(page.getByText(/Estimated weekly total/i)).toBeVisible();
  });

  test("Theme switching, V4 backup import, offline logging, and PWA endpoints", async ({
    page,
    request,
  }) => {
    const manifestRes = await request.get("/manifest.webmanifest");
    expect(manifestRes.status()).toBe(200);
    const swRes = await request.get("/sw.js");
    expect(swRes.status()).toBe(200);
    const healthRes = await request.get("/api/health");
    expect(healthRes.status()).toBe(200);

    await page.goto("/profile");
    await page.getByRole("button", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // Import V4 JSON backup
    const v4Backup = JSON.stringify({
      soy: 50,
      targets: { cal: 2400, protein: 190, carbs: 240, fat: 70, goal: 94 },
      entries: [
        {
          id: "imp-1",
          type: "meal",
          date: "2026-11-26",
          time: "12:00",
          name: "Imported Shiro & Injera",
          cal: 620,
          protein: 24,
        },
      ],
      logs: [{ date: "2026-11-26", weight: 100.5 }],
    });

    await page.locator('input[type="file"]').setInputFiles({
      name: "fitplan-v4.json",
      mimeType: "application/json",
      buffer: Buffer.from(v4Backup, "utf8"),
    });
    await expect(page.getByText(/backup imported/i)).toBeVisible();

    // Offline test
    await page.context().setOffline(true);
    await page.goto("/");
    await page.getByRole("button", { name: "+250ml" }).click();
    await expect(page.getByText(/250 \/ 3,000 ml/i)).toBeVisible();
    await page.context().setOffline(false);
  });

  test("Auth screens render cleanly", async ({ page }) => {
    await page.goto("/auth/login");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    await page.goto("/auth/signup");
    await expect(
      page.getByRole("heading", { name: "Create account" })
    ).toBeVisible();
    await page.goto("/auth/forgot-password");
    await expect(
      page.getByRole("heading", { name: "Reset password" })
    ).toBeVisible();
  });

  test("Responsive layouts have zero horizontal overflow across mobile and desktop widths in light and dark modes", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const widths = [320, 375, 390, 430, 768, 1024, 1440];
    const routes = [
      "/",
      "/workout",
      "/nutrition",
      "/progress",
      "/profile",
      "/auth/login",
      "/auth/signup",
    ];

    for (const theme of ["Light", "Dark"] as const) {
      await page.goto("/profile");
      await page.getByRole("button", { name: theme }).click();
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        theme.toLowerCase()
      );

      for (const width of widths) {
        await page.setViewportSize({ width, height: 844 });
        for (const route of routes) {
          await page.goto(route);
          await page.waitForLoadState("networkidle");
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth
          );
          expect(
            overflow,
            `Horizontal overflow in ${theme} mode at ${width}px on ${route}`
          ).toBe(false);
        }
      }
    }
  });
});
