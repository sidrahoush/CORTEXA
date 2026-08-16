import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', msg => console.log('CONSOLE:', msg.text().substring(0, 300)));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  
  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());
  
  // Inject before page load - run onload handler manually after DOM is ready
  await page.addInitScript(() => {
    const oldAddEventListener = window.addEventListener;
    window.addEventListener = function(type, listener, options) {
      if (type === 'load' && typeof listener === 'function') {
        // Skip waiting for image loads - trigger after DOMContentLoaded
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
          setTimeout(listener, 0);
          return;
        }
        document.addEventListener('DOMContentLoaded', () => setTimeout(listener, 100));
        return;
      }
      return oldAddEventListener.call(this, type, listener, options);
    };
  });
  
  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(4000);
  
  const state = await page.evaluate(() => ({
    rowCount: document.querySelectorAll('#quoteBody tr').length,
    taCount: document.querySelectorAll('#quoteBody textarea').length,
    authView: !document.getElementById('authView')?.classList.contains('hidden'),
    dashboardView: !document.getElementById('dashboardView')?.classList.contains('hidden')
  }));
  console.log('State:', state);
  
  await browser.close();
})();
