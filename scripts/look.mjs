// 실제 사이트를 브라우저로 열어 화면 사진과 오류를 남깁니다. (GitHub Actions 에서 실행, 읽기만)
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';
const B = 'https://zeminism-archive.pages.dev';
mkdirSync('shots', { recursive: true });
const browser = await chromium.launch();
const runs = [['phone', devices['iPhone 13']], ['desktop', { viewport: { width: 1280, height: 860 } }]];
for (const [name, dev] of runs) {
  const ctx = await browser.newContext({ ...dev, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`[${name}] console.${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => console.log(`[${name}] 페이지 오류: ${e.message}\n${e.stack || ''}`));
  page.on('requestfailed', (r) => console.log(`[${name}] 요청 실패: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 400) console.log(`[${name}] ${r.status()} ${r.url()}`); });
  for (const path of ['/', '/#todo', '/#artists', '/#movies', '/admin']) {
    try {
      const res = await page.goto(B + path, { waitUntil: 'networkidle', timeout: 45000 });
      await page.waitForTimeout(2500);
      const text = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 300);
      console.log(`[${name}] ${path} → ${res?.status()} | ${text}`);
      await page.screenshot({ path: `shots/${name}${path.replace(/[\/#]/g, '_') || '_home'}.png`, fullPage: false });
    } catch (e) { console.log(`[${name}] ${path} 못 엶: ${e.message}`); }
  }
  // 첫 항목 열어 보기
  try {
    await page.goto(B + '/', { waitUntil: 'networkidle' });
    const card = page.locator('.card, .item, [data-id]').first();
    if (await card.count()) { await card.click(); await page.waitForTimeout(2000); await page.screenshot({ path: `shots/${name}_detail.png` }); console.log(`[${name}] 항목 열기 → ${page.url()}`); }
  } catch (e) { console.log(`[${name}] 항목 열기 실패: ${e.message}`); }
  await ctx.close();
}
await browser.close();
