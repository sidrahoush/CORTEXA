import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  page.on('requestfailed', req => console.log('REQ FAILED:', req.url(), req.failure()?.errorText));
  page.on('response', resp => {
    if (resp.status() >= 400) console.log('HTTP', resp.status(), resp.url());
  });
  
  try {
    await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 15000 });
    console.log('Page loaded');
    await page.waitForTimeout(3000);
    const title = await page.title();
    console.log('Title:', title);
  } catch (e) {
    console.log('Error:', e.message);
  }
  await browser.close();
})();
