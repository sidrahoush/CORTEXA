import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', msg => console.log('CONSOLE:', msg.text().substring(0, 300)));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  
  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());
  
  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3000);
  
  // Manually trigger window.onload
  await page.evaluate(() => {
    if (typeof window.onload === 'function') {
      window.onload();
    }
  });
  await page.waitForTimeout(2000);
  
  const state = await page.evaluate(() => ({
    rowCount: document.querySelectorAll('#quoteBody tr').length,
    taCount: document.querySelectorAll('#quoteBody textarea').length
  }));
  console.log('State after manual onload:', state);
  
  await browser.close();
})();
