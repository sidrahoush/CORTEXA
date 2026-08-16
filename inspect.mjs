import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  
  // Block image requests to avoid 404 delays
  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());
  
  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3000);
  
  const initialTaCount = await page.evaluate(() => document.querySelectorAll('textarea').length);
  console.log('Initial textarea count:', initialTaCount);
  
  await page.click('button:has-text("Login to Dashboard")');
  await page.waitForTimeout(1500);
  
  const afterLoginTaCount = await page.evaluate(() => document.querySelectorAll('#quoteBody textarea').length);
  console.log('After login textarea count:', afterLoginTaCount);
  
  const rowCount = await page.evaluate(() => document.querySelectorAll('#quoteBody tr').length);
  console.log('Row count:', rowCount);
  
  await browser.close();
})();
