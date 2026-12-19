import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const tmpPdfDir = path.join(rootDir, 'qa', 'pdf-pages');
const outPdf = path.join(rootDir, 'slides-backup.pdf');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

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
  if (!fs.existsSync(distDir)) throw new Error('dist/ missing');
  fs.mkdirSync(tmpPdfDir, { recursive: true });

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true,
    args: ['--disable-gpu', '--no-sandbox'],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    await page.emulateMedia({ media: 'screen' });

    for (let i = 1; i <= 47; i++) {
      await page.goto(`${baseUrl}/${i}?clicks=10`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(220);
      const padded = String(i).padStart(2, '0');
      await page.pdf({
        path: path.join(tmpPdfDir, `slide-${padded}.pdf`),
        width: '1280px',
        height: '720px',
        printBackground: true,
        margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
        pageRanges: '1',
      });
    }
  } finally {
    await browser.close();
    server.close();
  }

  // Merge all 47 vector PDF pages using PyMuPDF
  const pyCode = `
import pymupdf, glob, os
out = pymupdf.open()
for f in sorted(glob.glob(r"${tmpPdfDir}\\slide-*.pdf")):
    doc = pymupdf.open(f)
    out.insert_pdf(doc, from_page=0, to_page=0)
    doc.close()
out.save(r"${outPdf}")
print("Merged pages:", len(out))
out.close()
`;
  execFileSync('python', ['-c', pyCode], { stdio: 'inherit' });
  fs.rmSync(tmpPdfDir, { recursive: true, force: true });
  console.log('Saved PDF:', outPdf);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
