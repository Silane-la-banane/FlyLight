import { chromium } from "playwright";

const baseUrl = process.env.FLYLIGHT_WEB_URL ?? "http://127.0.0.1:8081";
const outputDir = "docs/conception/maquettes";

const routes = [
  ["index", "/"],
  ["login", "/login"],
  ["register", "/register"],
  ["airport-departure", "/airport-departure"],
  ["airport-arrival", "/airport-arrival"],
  ["calendar", "/calendar"],
  ["loading", "/loading"],
  ["results", "/results"],
  ["flight-details", "/flight-details"],
  ["passenger", "/passenger"],
  ["payment-summary", "/payment-summary"],
  ["card-payment", "/card-payment"],
  ["processing", "/processing"],
  ["confirmation", "/confirmation"],
  ["trips", "/trips"],
  ["ticket-details", "/ticket-details?id=1"],
  ["profile", "/profile"],
  ["explore", "/explore"],
];

const browser = await chromium.launch({ headless: true });
for (const theme of ["clair", "sombre"]) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    colorScheme: theme === "clair" ? "light" : "dark",
  });
  const page = await context.newPage();

  await page.route("**/api.flylights.space/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  for (const [name, route] of routes) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
    await page.screenshot({
      path: `${outputDir}/${name}-${theme}.png`,
      fullPage: true,
    });
  }
  await context.close();
}
await browser.close();
