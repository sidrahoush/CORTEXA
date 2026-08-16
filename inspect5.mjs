import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', msg => console.log('CONSOLE:', msg.text().substring(0, 300)));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  
  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());
  
  // Inject debug before navigation
  await page.addInitScript(() => {
    const orig = window.onload;
    console.log('Script loaded, onload exists:', !!orig);
    window.addEventListener('load', () => {
      console.log('Window load event fired');
      setTimeout(() => {
        console.log('After 1s, row count:', document.querySelectorAll('#quoteBody tr').length);
      }, 1000);
    });
  });
  
  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(6000);
  
  // Check window.onload
  const onloadInfo = await page.evaluate(() => {
    return {
      onloadType: typeof window.onload,
      hasOnload: !!window.onload,
      onloadString: String(window.onload).substring(0, 500)
    };
  });
  console.log('onloadInfo:', onloadInfo);
  
  await browser.close();
})();
