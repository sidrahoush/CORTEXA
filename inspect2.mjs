import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text().substring(0, 200)));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  page.on('requestfailed', req => console.log('REQ FAILED:', req.url().substring(0, 100), req.failure()?.errorText));
  
  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());
  
  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  
  // Check various states
  const info = await page.evaluate(() => {
    return {
      authView: document.getElementById('authView')?.classList.contains('hidden'),
      dashboardView: document.getElementById('dashboardView')?.classList.contains('hidden'),
      masthead: document.getElementById('masthead')?.classList.contains('hidden'),
      tbodyExists: !!document.getElementById('quoteBody'),
      tbodyHTML: document.getElementById('quoteBody')?.innerHTML?.substring(0, 200),
      rowCount: document.querySelectorAll('#quoteBody tr').length,
      allInputs: document.querySelectorAll('input').length,
      allTextareas: document.querySelectorAll('textarea').length
    };
  });
  console.log('Info:', JSON.stringify(info, null, 2));
  
  await browser.close();
})();
