const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  // Bot fake no localStorage (token fake — só p/ abrir o picker, sem chamada real)
  await page.addInitScript(() => {
    const bots = [{
      id: 'bot_fake', name: 'TestBot', username: '@testbot', token: '123456789:FAKETOKENFORUI', status: 'online', discoveredAt: new Date().toISOString()
    }];
    localStorage.setItem('snake_club_clean_bots', JSON.stringify(bots));
    localStorage.setItem('snake_club_clean_active_bot_id', 'bot_fake');
    localStorage.setItem('snake_club_clean_channels', JSON.stringify([]));
  });

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  // Sem bot conectado real nao chega aqui — validamos picker com bot fake:
  const sparkles = page.locator('button[title="Emoji Premium (Telegram)"]');
  console.log('SPARKLES_ENABLED:', await sparkles.isEnabled());
  await sparkles.click();
  await page.waitForTimeout(500);

  const pickerBox = await page.locator('.popover-rb').boundingBox().catch(() => null);
  console.log('PICKER_BOX:', pickerBox ? JSON.stringify(pickerBox) : 'null');

  // Verifica se o picker esta dentro do viewport (nao cortado)
  if (pickerBox) {
    console.log('PICKER_INSIDE_VIEWPORT:', pickerBox.x >= 0 && pickerBox.y >= 0 && pickerBox.x + pickerBox.width <= 1440 && pickerBox.y + pickerBox.height <= 900);
  }

  // Aba Por ID
  await page.locator('button:has-text("Por ID")').click();
  await page.waitForTimeout(200);
  console.log('TAB_ID_INPUT:', (await page.locator('input[placeholder*="custom_emoji_id"]').count()) > 0);

  // Screenshot com o picker aberto
  await page.screenshot({ path: 'C:\\Users\\luiz\\AppData\\Local\\Temp\\opencode\\sc-emoji-open.png' });
  console.log('SCREENSHOT: sc-emoji-open.png');

  // Fecha e testa o outro popover (emoji simples)
  await page.locator('button[aria-label="Fechar"]').click().catch(() => {});
  await page.locator('button[title="Inserir Emoji"]').click();
  await page.waitForTimeout(300);
  const emojiGrid = await page.locator('button:has-text("🐍")').count();
  console.log('BASIC_EMOJI_PICKER:', emojiGrid > 0);

  await page.screenshot({ path: 'C:\\Users\\luiz\\AppData\\Local\\Temp\\opencode\\sc-home.png' });

  console.log('CONSOLE_ERRORS:', consoleErrors.length ? consoleErrors.join(' | ') : 'none');
  console.log('PAGE_ERRORS:', pageErrors.length ? pageErrors.join(' | ') : 'none');

  await browser.close();
})().catch((e) => { console.error('FATAL:', e.message); process.exit(1); });
