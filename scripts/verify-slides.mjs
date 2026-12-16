import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const qaDir = path.join(rootDir, 'qa');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const TOTAL_SLIDES = 40;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};

function startStaticServer() {
  const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'));
  const server = http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    const filePath = path.join(distDir, rawUrl === '/' ? 'index.html' : rawUrl);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(indexHtml);
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function run() {
  if (!fs.existsSync(distDir)) {
    throw new Error('dist/ not found. Run `npm run build` first.');
  }
  fs.mkdirSync(qaDir, { recursive: true });
  for (const f of fs.readdirSync(qaDir)) {
    if (f.endsWith('.png')) fs.unlinkSync(path.join(qaDir, f));
  }

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`Serving dist/ at ${baseUrl}`);

  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true,
    args: ['--disable-gpu', '--no-sandbox'],
  });

  const consoleErrors = [];
  const pageErrors = [];
  const overflowIssues = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('Failed to patch FloatingVue')) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });

    // Check all 40 slides
    for (let i = 1; i <= TOTAL_SLIDES; i++) {
      // Confirm Slide 18 (QExercise) hides answers at click 0
      if (i === 18) {
        await page.goto(`${baseUrl}/${i}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(240);
        const text0 = await page.locator(`.slidev-page-${i}`).innerText().catch(() => page.locator('body').innerText());
        if (text0.includes('9.4') || text0.includes('5.7')) {
          throw new Error('Slide 18 leaked quiz answers at click 0!');
        }
        await page.screenshot({ path: path.join(qaDir, 'slide-18-s0.png') });
      }

      await page.goto(`${baseUrl}/${i}?clicks=10`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(240);

      const metrics = await page.evaluate((slideNum) => {
        const el =
          document.querySelector(`.slidev-page-${slideNum} .slidev-layout`) ||
          document.querySelector('.slidev-layout');
        if (!el) return { found: false };
        const rect = el.getBoundingClientRect();
        return {
          found: true,
          scrollW: el.scrollWidth,
          clientW: el.clientWidth,
          scrollH: el.scrollHeight,
          clientH: el.clientHeight,
          rectW: Math.round(rect.width),
          rectH: Math.round(rect.height),
          text: el.innerText.slice(0, 100),
        };
      }, i);

      if (!metrics.found) {
        throw new Error(`Slide ${i}: .slidev-layout not found`);
      }

      if (metrics.scrollH > metrics.clientH + 4 || metrics.scrollW > metrics.clientW + 4) {
        overflowIssues.push({ slide: i, ...metrics });
      }

      const padded = String(i).padStart(2, '0');
      await page.screenshot({ path: path.join(qaDir, `slide-${padded}.png`) });
    }

    // Exercise Interactive Demos
    // 1. Slide 04 AgentLoop
    await page.goto(`${baseUrl}/4`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Bước tiếp →' }).click();
    await page.getByRole('button', { name: 'Bước tiếp →' }).click();
    await page.getByRole('button', { name: 'Bước tiếp →' }).click();
    await page.waitForTimeout(320);
    const s4Text = await page.locator('body').innerText();
    if (!s4Text.includes('Ô 1, Phải →')) {
      throw new Error('Slide 04 AgentLoop step check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-04-loop.png') });

    // 2. Slide 06 GammaCompare
    await page.goto(`${baseUrl}/6`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'γ = 0.5' }).click();
    const s6Text = await page.locator('body').innerText();
    if (!s6Text.includes('5.0') || !s6Text.includes('Chọn A')) {
      throw new Error('Slide 06 GammaCompare check failed');
    }

    // 3. Slide 08 CrossMapDemo (model-based)
    await page.goto(`${baseUrl}/8`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Lượt 3' }).click();
    await page.waitForTimeout(1300);
    const s8mbText = await page.locator('body').innerText();
    if ((!s8mbText.includes('-10') && !s8mbText.includes('−10')) || !s8mbText.includes('0.75')) {
      throw new Error('Slide 08 CrossMapDemo check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-08-slip.png') });

    // 4. Slide 09 CrossMapDemo (direct)
    await page.goto(`${baseUrl}/9`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Lượt 3' }).click();
    await page.waitForTimeout(200);
    const s9Text = await page.locator('body').innerText();
    if ((!s9Text.includes('-11') && !s9Text.includes('−11')) || !s9Text.includes('= 4')) {
      throw new Error('Slide 09 CrossMapDemo check failed');
    }

    // 5. Slide 13 TDWalkthrough
    await page.goto(`${baseUrl}/13`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Bước 1: B → C' }).click();
    await page.getByRole('button', { name: 'Bước 2: C → D' }).click();
    await page.getByRole('button', { name: 'Bước 3: B → C lại' }).click();
    await page.waitForTimeout(200);
    const s13Text = await page.locator('body').innerText();
    if (!s13Text.includes('lan ngược') || !s13Text.includes('= 0')) {
      throw new Error('Slide 13 TDWalkthrough step 3 check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-13-step3.png') });

    // 6. Slide 18 QExercise
    await page.goto(`${baseUrl}/18`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Hiện Mục tiêu y/i }).click();
    await page.getByRole('button', { name: /Hiện Q mới/i }).click();
    const s18Text = await page.locator('body').innerText();
    if (!s18Text.includes('9.4') || !s18Text.includes('5.7')) {
      throw new Error('Slide 18 QExercise reveal check failed');
    }

    // 7. Slide 25 GridWorldDemo stepper
    await page.goto(`${baseUrl}/25`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Tua tới sát Kho báu/i }).click();
    for (let k = 0; k < 4; k++) {
      await page.getByRole('button', { name: /Pha tiếp|Bước pha tiếp/i }).click();
    }
    await page.waitForTimeout(260);
    const s25Text = await page.locator('body').innerText();
    if (!s25Text.includes('+20') || !s25Text.includes('terminal')) {
      throw new Error('Slide 25 GridWorldDemo stepper terminal check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-25-terminal.png') });

    // 8. Slide 26 GridWorldDemo trainer
    await page.goto(`${baseUrl}/26`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: '+500 lượt' }).click();
    await page.waitForFunction(() => document.body.innerText.includes('Hoàn tất 500 lượt'), { timeout: 10000 });
    await page.getByRole('button', { name: 'Bảng Q 4 hướng' }).click();
    await page.getByRole('button', { name: /Chạy thử chính sách/i }).click();
    await page.waitForFunction(() => document.body.innerText.includes('Kết quả: 6 bước'), { timeout: 10000 });
    const s26Text = await page.locator('body').innerText();
    if (!s26Text.includes('+15') || !s26Text.includes('không cập nhật Q')) {
      throw new Error('Slide 26 GridWorldDemo evaluation check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-26-eval.png') });

    // 9. Slide 27 ExplorationLab
    await page.goto(`${baseUrl}/27`, { waitUntil: 'networkidle' });
    const s27Text = await page.locator('body').innerText();
    if (!s27Text.includes('12.14') || !s27Text.includes('14.90')) {
      throw new Error('Slide 27 ExplorationLab benchmark check failed');
    }

    // 10. Slide 29 ExplorationFuncDemo
    await page.goto(`${baseUrl}/29`, { waitUntil: 'networkidle' });
    for (let k = 0; k < 6; k++) {
      await page.getByRole('button', { name: /Thử đường đang thắng/i }).click();
    }
    const s29FuncText = await page.locator('body').innerText();
    if (!s29FuncText.includes('Chọn A')) {
      throw new Error('Slide 29 ExplorationFuncDemo overtake check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-29-overtake.png') });

    // 11. Slide 34 ApproxQWalkthrough
    await page.goto(`${baseUrl}/34`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Sửa đồng thời w/i }).click();
    await page.getByRole('button', { name: /Kiểm tra Q mới/i }).click();
    const s34Text = await page.locator('body').innerText();
    if (!s34Text.includes('-2.5') && !s34Text.includes('−2.5')) {
      throw new Error('Slide 34 ApproxQWalkthrough check failed');
    }

    // 12. Slide 35 ApproxPacmanDemo
    await page.goto(`${baseUrl}/35`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Hạn chế: Ngõ cụt' }).click();
    await page.waitForTimeout(150);
    const s35Text = await page.locator('body').innerText();
    if (!s35Text.includes('Mù tịt') || !s35Text.includes('Ngõ cụt')) {
      throw new Error('Slide 35 ApproxPacmanDemo dead-end check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-35-deadend.png') });

    console.log(
      JSON.stringify(
        {
          slidesChecked: TOTAL_SLIDES,
          consoleErrors,
          pageErrors,
          overflowIssues,
          demosPassed: true,
        },
        null,
        2
      )
    );

    if (consoleErrors.length > 0 || pageErrors.length > 0 || overflowIssues.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
