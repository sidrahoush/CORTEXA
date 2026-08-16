import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push('JS ERROR: ' + err.message));
  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('ERR_FAILED') && !msg.text().includes('net::')) {
      errors.push('CONSOLE: ' + msg.text());
    }
  });

  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());

  console.log('Testing deployed site...');
  await page.goto('https://03ztz0jpg5j8.space.minimax.io', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => { if (typeof window.onload === 'function') window.onload(); });
  await page.waitForTimeout(2000);

  // Login
  await page.click('button:has-text("Login to Dashboard")');
  await page.waitForTimeout(1000);

  // Test all features
  const results = {};
  
  // 1. Text wrapping
  await page.fill('#quoteBody tr:nth-child(1) td:nth-child(2) textarea', 'لابتوب احترافي من نوع Dell XPS 15 بمواصفات عالية جداً');
  await page.waitForTimeout(300);
  results.textWrap = await page.evaluate(() => document.querySelector('#quoteBody tr:nth-child(1) td:nth-child(2) textarea').scrollHeight > 40);
  
  // 2. First/second party labels
  const firstDisplay = await page.textContent('#firstPartyDisplay');
  const secondDisplay = await page.textContent('#secondPartyDisplay');
  results.noFirstParty = !firstDisplay.includes('الطرف') && !firstDisplay.includes('First Party');
  results.noSecondParty = !secondDisplay.includes('الطرف') && !secondDisplay.includes('Second Party');
  
  // 3. Signature modal
  await page.click('.signature-box:has(#firstPartySigPreview) button:has-text("Draw")');
  await page.waitForTimeout(800);
  results.modalOpens = await page.evaluate(() => document.getElementById('sigModal').classList.contains('active'));
  
  // 4. Draw and save signature
  const canvas = await page.$('#sigPadCanvas');
  const box = await canvas.boundingBox();
  await page.evaluate((b) => {
    const c = document.getElementById('sigPadCanvas');
    const events = ['mousedown', 'mousemove', 'mousemove', 'mousemove', 'mouseup'];
    for (let i = 0; i < events.length; i++) {
      const evt = new MouseEvent(events[i], {
        clientX: b.x + 50 + i*40,
        clientY: b.y + 50 + i*10,
        bubbles: true, cancelable: true, button: 0
      });
      c.dispatchEvent(evt);
    }
  }, box);
  await page.waitForTimeout(300);
  
  const strokeCount = await page.evaluate(() => sigPadStrokes.length);
  results.drawWorks = strokeCount > 0;
  
  await page.click('#sigSaveBtn');
  await page.waitForTimeout(800);
  results.sigSaved = await page.evaluate(() => {
    return document.getElementById('firstPartySigPreview').querySelector('img') !== null;
  });
  
  console.log('\n=== TEST RESULTS ===');
  Object.entries(results).forEach(([k,v]) => console.log(`${v ? '✓' : '✗'} ${k}: ${v}`));
  
  console.log('\n=== ERRORS ===');
  if (errors.length === 0) console.log('No errors!');
  else errors.forEach(e => console.log(e));
  
  await browser.close();
})();
