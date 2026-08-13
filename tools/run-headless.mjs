/**
 * Runs one of the tools/*.html verification pages in headless Chrome and fails
 * the process if it reports any FAIL line.
 *
 *   node tools/run-headless.mjs tools/contrast-audit.html
 *
 * These live as browser pages rather than unit tests on purpose: the values they
 * check — color-mix() output, computed styles, shadow-root focus — only exist in
 * a real engine.
 */
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const page = process.argv[2];
if (!page) {
  console.error('usage: node tools/run-headless.mjs <page.html>');
  process.exit(2);
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'google-chrome',
    'google-chrome-stable',
    'chromium',
    'chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  for (const c of candidates) {
    if (c.includes('/')) {
      if (existsSync(c)) return c;
    } else {
      return c; // resolved through PATH
    }
  }
  return null;
}

const chrome = findChrome();
if (!chrome) {
  console.error('No Chrome/Chromium found. Set CHROME_PATH to run this check.');
  process.exit(2);
}

const server = await createServer({ server: { port: 0 }, logLevel: 'error' });
await server.listen();
const { port } = server.httpServer.address();

try {
  const dom = await new Promise((resolve, reject) => {
    const child = spawn(
      chrome,
      [
        '--headless',
        '--disable-gpu',
        '--no-sandbox',
        '--virtual-time-budget=30000',
        '--dump-dom',
        `http://localhost:${port}/${page}`,
      ],
      { stdio: ['ignore', 'pipe', 'ignore'] },
    );
    let out = '';
    child.stdout.on('data', (c) => (out += c));
    child.on('error', reject);
    child.on('exit', () => resolve(out));
  });

  const match = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/);
  if (!match) {
    console.error(`${page}: produced no output (did the script throw?)`);
    process.exit(2);
  }

  const report = match[1]
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, '&');

  const failures = report.split('\n').filter((l) => l.startsWith('FAIL'));
  if (failures.length > 0) {
    console.log(report);
    console.error(`\n✗ ${page}: ${failures.length} failure(s).`);
    process.exit(1);
  }

  console.log(report.trim().split('\n').slice(-3).join('\n'));
  console.log(`✓ ${page}`);
} finally {
  await server.close();
}
