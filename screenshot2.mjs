import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());
  // Block Google Fonts
  await page.route('**/fonts.googleapis.com/**', route => route.abort());
  await page.route('**/fonts.gstatic.com/**', route => route.abort());

  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { if (typeof window.onload === 'function') window.onload(); });
  await page.waitForTimeout(1500);

  await page.click('button:has-text("Login to Dashboard")');
  await page.waitForTimeout(1000);

  await page.fill('#secondPartyName', 'شركة المستقبل التقني');
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(2) textarea', 'لابتوب Dell XPS 15');
  await page.waitForTimeout(500);

  // Use page.evaluate to take screenshot via DOM-to-image conversion
  console.log('Trying to take screenshot via document.documentElement...');
  
  // Force document fonts ready
  await page.evaluate(() => {
    if (document.fonts && document.fonts.ready) {
      return Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1000))]);
    }
  });
  
  try {
    const result = await page.screenshot({ 
      path: 'screen_view.png', 
      fullPage: false,
      timeout: 5000,
      animations: 'disabled',
      caret: 'hide',
    });
    console.log('Screen screenshot saved, size:', result.length);
  } catch (e) {
    console.log('Screen err:', e.message);
    // Try using clip
    try {
      const result = await page.screenshot({ 
        path: 'screen_view.png', 
        clip: { x: 0, y: 0, width: 1400, height: 900 },
        timeout: 5000,
        animations: 'disabled',
      });
      console.log('Screen clip screenshot saved, size:', result.length);
    } catch (e2) {
      console.log('Screen clip err:', e2.message);
    }
  }

  // Print mode
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(500);
  try {
    const result = await page.screenshot({ 
      path: 'print_view.png', 
      fullPage: false,
      timeout: 5000,
      animations: 'disabled',
    });
    console.log('Print screenshot saved, size:', result.length);
  } catch (e) {
    console.log('Print err:', e.message);
  }

  await browser.close();
  console.log('Done');
})();
