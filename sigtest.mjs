import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  page.on('console', msg => { if (msg.type() === 'error' && !msg.text().includes('ERR_FAILED')) console.log('CONSOLE ERR:', msg.text()); });

  await page.route('**/*.{jpg,jpeg,png,webp,gif}', route => route.abort());

  await page.goto('http://localhost:8766/cortexa_test/index.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { if (typeof window.onload === 'function') window.onload(); });
  await page.waitForTimeout(1500);

  await page.click('button:has-text("Login to Dashboard")');
  await page.waitForTimeout(1000);

  // Open signature modal
  await page.click('.signature-box:has(#firstPartySigPreview) button:has-text("Draw")');
  await page.waitForTimeout(800);

  // Get canvas info
  const info = await page.evaluate(() => {
    const c = document.getElementById('sigPadCanvas');
    const r = c.getBoundingClientRect();
    return { 
      width: c.width, 
      height: c.height,
      rectX: r.x, rectY: r.y, rectW: r.width, rectH: r.height,
      drawing: sigPadDrawing,
      ctxType: sigPadCtx ? typeof sigPadCtx : 'none',
      scrollY: window.scrollY
    };
  });
  console.log('Canvas info:', info);

  // Use page.evaluate to simulate drawing
  await page.evaluate(() => {
    const c = document.getElementById('sigPadCanvas');
    const r = c.getBoundingClientRect();
    const events = ['mousedown', 'mousemove', 'mousemove', 'mouseup'];
    const positions = [
      { x: r.x + 50, y: r.y + 50 },
      { x: r.x + 150, y: r.y + 80 },
      { x: r.x + 200, y: r.y + 60 },
      { x: r.x + 250, y: r.y + 100 }
    ];
    for (let i = 0; i < events.length; i++) {
      const evt = new MouseEvent(events[i], {
        clientX: positions[i].x,
        clientY: positions[i].y,
        bubbles: true,
        cancelable: true,
        button: 0
      });
      c.dispatchEvent(evt);
    }
  });
  await page.waitForTimeout(500);

  const strokeCount = await page.evaluate(() => sigPadStrokes.length);
  console.log('Strokes via dispatchEvent:', strokeCount);

  // Now try save
  await page.click('#sigSaveBtn');
  await page.waitForTimeout(800);

  const hasImg = await page.evaluate(() => {
    return document.getElementById('firstPartySigPreview').querySelector('img') !== null;
  });
  console.log('Signature saved:', hasImg);

  await browser.close();
})();
