import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  let pageErrors = [];
  page.on('pageerror', err => { 
    pageErrors.push(err.message);
    console.log('PAGE ERROR:', err.message);
  });
  
  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());
  
  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  
  // Wait for full load
  console.log('Page errors:', pageErrors);
  
  // Force a check after a longer wait
  await page.waitForTimeout(2000);
  const final = await page.evaluate(() => ({
    rowCount: document.querySelectorAll('#quoteBody tr').length,
    taCount: document.querySelectorAll('#quoteBody textarea').length
  }));
  console.log('Final state:', final);
  
  await browser.close();
})();
