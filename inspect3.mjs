import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text().substring(0, 200)));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  
  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());
  
  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  
  // Try to call addRow manually
  const result = await page.evaluate(() => {
    try {
      // Check if addRow is defined
      if (typeof addRow === 'function') {
        addRow();
        return { ok: true, rowCount: document.querySelectorAll('#quoteBody tr').length };
      } else {
        return { ok: false, error: 'addRow not defined' };
      }
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });
  console.log('Manual addRow:', result);
  
  // Check applyLanguage
  const langResult = await page.evaluate(() => {
    try {
      if (typeof applyLanguage === 'function') {
        applyLanguage('en');
        return { ok: true };
      }
      return { ok: false };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  });
  console.log('applyLanguage:', langResult);
  
  await browser.close();
})();
