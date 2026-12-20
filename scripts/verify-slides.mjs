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
const TOTAL_SLIDES = 47;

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

    // Check all 47 slides
    for (let i = 1; i <= TOTAL_SLIDES; i++) {
      // Confirm Slide 22 (QExercise) hides answers at click 0
      if (i === 22) {
        await page.goto(`${baseUrl}/${i}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(240);
        const text0 = await page.locator(`.slidev-page-${i}`).innerText().catch(() => page.locator('body').innerText());
        if (text0.includes('9.4') || text0.includes('5.7')) {
          throw new Error('Slide 22 leaked quiz answers at click 0!');
        }
        await page.screenshot({ path: path.join(qaDir, 'slide-22-s0.png') });
      }

      await page.goto(`${baseUrl}/${i}?clicks=10`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(240);

      const metrics = await page.evaluate((slideNum) => {
        const el =
          document.querySelector(`.slidev-page-${slideNum} .slidev-layout`) ||
          document.querySelector('.slidev-layout');
        if (!el) return { found: false };
        const rect = el.getBoundingClientRect();
        const clippedText = [];
        // Container scroll sizes do not detect clipped SVG text or title glyphs.
        for (const label of el.querySelectorAll('.fit-header h1, .fit-breadcrumb, svg text')) {
          const range = document.createRange();
          range.selectNodeContents(label);
          const textRect = range.getBoundingClientRect();
          const bounds = label.closest('svg')?.getBoundingClientRect() ?? rect;
          if (textRect.width > 0 && bounds.width > 0 &&
              (textRect.left < bounds.left - 3 || textRect.right > bounds.right + 3)) {
            clippedText.push(label.textContent.trim());
          }
        }
        return {
          found: true,
          clippedText,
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

      if (metrics.scrollH > metrics.clientH + 4 || metrics.scrollW > metrics.clientW + 4 || metrics.clippedText.length > 0) {
        overflowIssues.push({ slide: i, ...metrics });
      }

      const padded = String(i).padStart(2, '0');
      await page.screenshot({ path: path.join(qaDir, `slide-${padded}.png`) });
    }

    // Exercise Interactive Demos
    // 1. Slide 05 AgentLoop
    await page.goto(`${baseUrl}/5`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Bước tiếp →' }).click();
    await page.getByRole('button', { name: 'Bước tiếp →' }).click();
    await page.getByRole('button', { name: 'Bước tiếp →' }).click();
    await page.waitForTimeout(320);
    const s5Text = await page.locator('body').innerText();
    if (!s5Text.includes('Ô 1, Phải →')) {
      throw new Error('Slide 05 AgentLoop step check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-05-loop.png') });

    // 2. Slide 07 GammaCompare
    await page.goto(`${baseUrl}/7`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'γ = 0.5' }).click();
    const s7Text = await page.locator('body').innerText();
    if (!s7Text.includes('5.0') || !s7Text.includes('Chọn A')) {
      throw new Error('Slide 07 GammaCompare check failed');
    }

    // 3. Slide 08 CrossMapDemo (model-based)
    await page.goto(`${baseUrl}/8`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'L4' }).click();
    await page.waitForTimeout(1300);
    const s8mbText = await page.locator('body').innerText();
    if ((!s8mbText.includes('-10') && !s8mbText.includes('−10')) || !s8mbText.includes('0.75')) {
      throw new Error('Slide 08 CrossMapDemo check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-08-slip.png') });

    // 4. Slide 10 CrossMapDemo (direct)
    await page.goto(`${baseUrl}/10`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'L4' }).click();
    await page.waitForTimeout(200);
    const s10Text = await page.locator('body').innerText();
    if ((!s10Text.includes('-11') && !s10Text.includes('−11')) || !s10Text.includes('= 4')) {
      throw new Error('Slide 10 CrossMapDemo check failed');
    }

    // 5. Slide 15 TDWalkthrough
    await page.goto(`${baseUrl}/15`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Bước tiếp:/i }).click();
    await page.getByRole('button', { name: /Bước tiếp:/i }).click();
    await page.getByRole('button', { name: /Bước tiếp:/i }).click();
    await page.waitForTimeout(200);
    const s15Text = await page.locator('body').innerText();
    if (!s15Text.includes('lan ngược') || !s15Text.includes('= 0')) {
      throw new Error('Slide 15 TDWalkthrough step 3 check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-15-step3.png') });

    // 6. Slide 22 QExercise
    await page.goto(`${baseUrl}/22`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Hiện Mục tiêu y/i }).click();
    await page.getByRole('button', { name: /Hiện Q mới/i }).click();
    const s22Text = await page.locator('body').innerText();
    if (!s22Text.includes('9.4') || !s22Text.includes('5.7')) {
      throw new Error('Slide 22 QExercise reveal check failed');
    }

    // 7. Slide 26 GridWorldDemo stepper
    await page.goto(`${baseUrl}/26`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Tới sát Kho báu/i }).click();
    for (let k = 0; k < 4; k++) {
      await page.getByRole('button', { name: /Pha tiếp/i }).click();
    }
    await page.waitForTimeout(260);
    const s28Text = await page.locator('body').innerText();
    if (!s28Text.includes('+20') || !s28Text.includes('terminal')) {
      throw new Error('Slide 26 GridWorldDemo stepper terminal check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-26-terminal.png') });

    // 8. Slide 29 GridWorldDemo trainer
    await page.goto(`${baseUrl}/29`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Huấn luyện 500 lượt' }).click();
    await page.waitForFunction(() => document.body.innerText.includes('Hoàn tất 500 lượt'), { timeout: 10000 });
    await page.getByRole('button', { name: 'Bảng Q 4 hướng' }).click();
    await page.getByRole('button', { name: /Chạy thử chính sách/i }).click();
    await page.waitForFunction(() => document.body.innerText.includes('Kết quả: 6 bước'), { timeout: 10000 });
    const s29Text = await page.locator('body').innerText();
    if (!s29Text.includes('+15') || !s29Text.includes('không cập nhật Q')) {
      throw new Error('Slide 29 GridWorldDemo evaluation check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-29-eval.png') });

    // 9. Slide 32 ExplorationFuncDemo
    await page.goto(`${baseUrl}/32`, { waitUntil: 'networkidle' });
    for (let k = 0; k < 6; k++) {
      await page.getByRole('button', { name: /Thử đường đang thắng/i }).click();
    }
    const s32FuncText = await page.locator('body').innerText();
    if (!s32FuncText.includes('Chọn A')) {
      throw new Error('Slide 32 ExplorationFuncDemo overtake check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-32-overtake.png') });

    // 10. Slide 34 ExplorationLab
    await page.goto(`${baseUrl}/34`, { waitUntil: 'networkidle' });
    const s34LabText = await page.locator('body').innerText();
    if (!s34LabText.includes('12.14') || !s34LabText.includes('14.90')) {
      throw new Error('Slide 34 ExplorationLab benchmark check failed');
    }
    await page.getByRole('button', { name: /Xem chiến lược tiếp/i }).click();
    await page.waitForTimeout(200);
    const s34NextText = await page.locator('body').innerText();
    if (!s34NextText.includes('ε = 0.2 (Cân bằng)')) {
      throw new Error('Slide 34 ExplorationLab next strategy check failed');
    }

    // 11. Slide 40 ApproxQWalkthrough
    await page.goto(`${baseUrl}/40`, { waitUntil: 'networkidle' });
    await page.locator('.aqw-next-btn').click();
    await page.locator('.aqw-next-btn').click();
    await page.locator('.aqw-next-btn').click();
    const s40Text = await page.locator('body').innerText();
    if (!s40Text.includes('-2.5') && !s40Text.includes('−2.5')) {
      throw new Error('Slide 40 ApproxQWalkthrough check failed');
    }

    // 12. Slide 41 ApproxPacmanDemo
    await page.goto(`${baseUrl}/41`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Thử w₂ = 0/i }).click();
    await page.waitForTimeout(120);
    const s41PresetText = await page.locator('body').innerText();
    if (!s41PresetText.includes('không còn sợ ma')) {
      throw new Error('Slide 41 ApproxPacmanDemo preset w2=0 check failed');
    }
    await page.getByRole('button', { name: 'Hạn chế: Ngõ cụt' }).click();
    await page.waitForTimeout(150);
    const s41Text = await page.locator('body').innerText();
    if (!s41Text.includes('Chưa có trong bảng') || !s41Text.includes('Ngõ cụt')) {
      throw new Error('Slide 41 ApproxPacmanDemo dead-end check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-41-deadend.png') });

    // 13. Slide 45 RLSkillTree interactive
    await page.goto(`${baseUrl}/45`, { waitUntil: 'networkidle' });
    await page.locator('.st-svg').getByText('3. TD Learning').click();
    await page.waitForTimeout(120);
    const s45TdText = await page.locator('body').innerText();
    if (!s45TdText.includes('Cập nhật V(s) ngay sau mỗi bước đi')) {
      throw new Error('Slide 45 RLSkillTree TD node click check failed');
    }
    await page.locator('.st-svg').getByText('6b. Policy Search').click();
    await page.waitForTimeout(120);
    const s45PsText = await page.locator('body').innerText();
    if (!s45PsText.includes('Điều chỉnh trực tiếp vector w')) {
      throw new Error('Slide 45 RLSkillTree Policy Search node click check failed');
    }
    await page.screenshot({ path: path.join(qaDir, 'demo-slide-45-skilltree.png') });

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
