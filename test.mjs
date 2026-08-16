import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push('JS ERROR: ' + err.message));
  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('ERR_FAILED')) {
      errors.push('CONSOLE: ' + msg.text());
    }
  });

  // Block image requests to avoid 404 delays
  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());

  console.log('Loading page...');
  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);

  // Manually trigger window.onload since some images fail to load
  await page.evaluate(() => { if (typeof window.onload === 'function') window.onload(); });
  await page.waitForTimeout(2000);

  // Login
  console.log('Logging in...');
  await page.click('button:has-text("Login to Dashboard")');
  await page.waitForTimeout(800);

  // Add a row with long text to test wrapping
  console.log('Testing table cell text wrapping...');
  const firstTA = page.locator('#quoteBody tr:nth-child(1) td:nth-child(2) textarea');
  await firstTA.fill('لابتوب احترافي من نوع Dell XPS 15 بمواصفات عالية جداً ومميز للعمليات الحسابية');
  await page.waitForTimeout(500);

  // Check textarea height grew
  const ta1 = await page.evaluate(() => {
    const ta = document.querySelector('#quoteBody tr:nth-child(1) td:nth-child(2) textarea');
    return { scrollHeight: ta.scrollHeight, offsetHeight: ta.offsetHeight, value: ta.value };
  });
  console.log('Textarea auto-resize:', ta1);
  console.log('✓ Text wrapping works:', ta1.scrollHeight > 40);

  // Test short text doesn't waste space
  const secondTA = page.locator('#quoteBody tr:nth-child(1) td:nth-child(2) textarea');
  await secondTA.fill('ماوس');
  await page.waitForTimeout(300);
  const ta2 = await page.evaluate(() => {
    const ta = document.querySelector('#quoteBody tr:nth-child(1) td:nth-child(2) textarea');
    return { offsetHeight: ta.offsetHeight };
  });
  console.log('Short text height:', ta2.offsetHeight, '(should be ~38-44)');

  // Add another row
  await firstTA.fill('لابتوب احترافي من نوع Dell XPS 15 بمواصفات عالية جداً ومميز للعمليات الحسابية');
  await page.click('button:has-text("+ Add New Row")');
  await page.waitForTimeout(300);
  await page.fill('#quoteBody tr:nth-child(2) td:nth-child(2) textarea', 'شاشة كمبيوتر LG 27 بوصة بدقة 4K');
  await page.waitForTimeout(300);

  // Test signature modal opening
  console.log('Testing signature drawing modal...');
  await page.click('.signature-box:has(#firstPartySigPreview) button:has-text("Draw")');
  await page.waitForTimeout(500);

  // Check modal is visible
  const modalVisible = await page.evaluate(() => {
    return document.getElementById('sigModal').classList.contains('active');
  });
  console.log('Signature modal opened:', modalVisible);

  if (modalVisible) {
    // Draw a signature on the canvas
    const canvas = await page.$('#sigPadCanvas');
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + 50, box.y + 50);
    await page.mouse.down();
    await page.mouse.move(box.x + 150, box.y + 80, { steps: 10 });
    await page.mouse.move(box.x + 200, box.y + 60, { steps: 10 });
    await page.mouse.move(box.x + 300, box.y + 100, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(500);

    // Check strokes
    const strokeCount = await page.evaluate(() => sigPadStrokes.length);
    console.log('Strokes captured:', strokeCount);

    // Click save
    await page.click('#sigSaveBtn');
    await page.waitForTimeout(1000);

    // Check signature preview was updated
    const hasImg = await page.evaluate(() => {
      const preview = document.getElementById('firstPartySigPreview');
      return { 
        hasImg: preview.querySelector('img') !== null, 
        innerHTML: preview.innerHTML.substring(0, 100),
        modalActive: document.getElementById('sigModal').classList.contains('active')
      };
    });
    console.log('Signature saved to preview:', hasImg);
  }

  // Test print preview
  console.log('Testing print preview...');
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'print_preview.png', fullPage: true, timeout: 10000 }).catch(e => console.log('Screenshot err:', e.message));
  console.log('Print screenshot saved');

  await page.emulateMedia({ media: 'screen' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'screen_view.png', fullPage: true, timeout: 10000 }).catch(e => console.log('Screenshot err:', e.message));
  console.log('Screen screenshot saved');

  // Test second party display
  await page.fill('#secondPartyName', 'شركة المستقبل التقني');
  await page.waitForTimeout(300);
  const secondDisplay = await page.textContent('#secondPartyDisplay');
  console.log('Second party display:', secondDisplay);
  console.log('✓ "الطرف الثاني" removed:', !secondDisplay.includes('الطرف') && !secondDisplay.includes('Second Party'));

  const firstDisplay = await page.textContent('#firstPartyDisplay');
  console.log('First party display:', firstDisplay);
  console.log('✓ "الطرف الأول" removed:', !firstDisplay.includes('الطرف') && !firstDisplay.includes('First Party'));

  // Test save quote
  page.on('dialog', dialog => dialog.accept());
  await page.click('button:has-text("Save & Record")');
  await page.waitForTimeout(500);

  console.log('\n=== Errors ===');
  if (errors.length === 0) console.log('No errors!');
  else errors.forEach(e => console.log(e));

  await browser.close();
})();
