import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());

  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { if (typeof window.onload === 'function') window.onload(); });
  await page.waitForTimeout(1500);

  // Login
  await page.click('button:has-text("Login to Dashboard")');
  await page.waitForTimeout(1000);

  // Fill in some data
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(2) textarea', 'لابتوب احترافي Dell XPS 15');
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(3) textarea', 'XPS-15-9550');
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(4) input', '2');
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(5) input', '1500');
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(6) input', '5');
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(10) textarea', 'سنتان');
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(10) textarea', 'USA');
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(10) textarea', 'متوفر');
  await page.waitForTimeout(300);

  // Add second row
  await page.click('button:has-text("+ Add New Row")');
  await page.waitForTimeout(200);
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(2) textarea', 'شاشة كمبيوتر LG 27 بوصة');
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(3) textarea', 'LG-27UL850');
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(4) input', '5');
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(5) input', '450');
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(6) input', '0');
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(10) textarea', 'سنة واحدة');
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(10) textarea', 'Korea');
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(10) textarea', 'جديد');
  await page.waitForTimeout(300);

  // Fill customer info
  await page.fill('#secondPartyName', 'شركة المستقبل التقني');
  await page.fill('#custAddress', 'دمشق - المالكي');
  await page.fill('#custPhone', '0112233445');
  await page.fill('#custEmail', 'info@future-tech.com');
  await page.fill('#custTaxNum', '12345');
  await page.fill('#firstPartyManager', 'مصطفى الأحمد');
  await page.waitForTimeout(300);

  // Take screenshot in screen mode
  console.log('Taking screen screenshot...');
  try {
    await page.screenshot({ 
      path: 'screen_view.png', 
      fullPage: true, 
      timeout: 30000,
      animations: 'disabled'
    });
    console.log('Screen screenshot saved');
  } catch (e) {
    console.log('Screen err:', e.message);
  }

  // Switch to print mode
  console.log('Taking print screenshot...');
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(800);
  try {
    await page.screenshot({ 
      path: 'print_view.png', 
      fullPage: true, 
      timeout: 30000,
      animations: 'disabled'
    });
    console.log('Print screenshot saved');
  } catch (e) {
    console.log('Print err:', e.message);
  }

  await browser.close();
  console.log('Done');
})();
