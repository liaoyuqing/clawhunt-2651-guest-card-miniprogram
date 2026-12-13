/**
 * 用本机无头浏览器把 docs/preview 的五个案例页抓成 PNG。
 * 这是真实浏览器渲染，不是手工拼图；每张图的像素尺寸、字节数和摘要都写进 docs/checks/screenshots.log。
 * 视口尺寸来自 docs/preview/manifest.json，与预览页同源。
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SCALE = 2;
const RUN_TAG = Date.now().toString(36);

function findBrowser() {
  const candidates = [
    process.env.EDGE_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return '';
}

const browser = findBrowser();
if (!browser) {
  process.stderr.write('未找到无头浏览器，可设置 EDGE_PATH 指向 msedge.exe 或 chrome.exe\n');
  process.exit(2);
}

const previewDir = fileURLToPath(new URL('../docs/preview/', import.meta.url));
const shotDir = fileURLToPath(new URL('../docs/screenshots/', import.meta.url));
mkdirSync(shotDir, { recursive: true });

const manifest = JSON.parse(readFileSync(previewDir + 'manifest.json', 'utf8'));
const log = ['screenshot run: browser=' + browser + ' scale=' + SCALE + ' cases=' + manifest.length];
const profiles = [];
let failed = 0;

async function waitForFile(path) {
  // 无头浏览器把截图交给子进程异步写盘，父进程先退出，所以这里轮询等文件落盘。
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (existsSync(path)) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return existsSync(path);
}

for (const item of manifest) {
  const target = shotDir + item.shot;
  let captured = false;
  let attempts = 0;
  let lastExit = null;

  while (!captured && attempts < 2) {
    attempts += 1;
    rmSync(target, { force: true });
    const profile = join(tmpdir(), 'clawhunt-2651-shot-' + item.id + '-' + RUN_TAG + '-' + attempts);
    profiles.push(profile);
    mkdirSync(profile, { recursive: true });

    const pageUri = new URL('../docs/preview/' + item.page, import.meta.url).href;
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--force-device-scale-factor=' + SCALE,
      '--user-data-dir=' + profile,
      '--window-size=' + item.width + ',' + item.height,
      '--screenshot=' + target,
      pageUri,
    ];
    const run = spawnSync(browser, args, { encoding: 'utf8', timeout: 60000 });
    lastExit = run.status === null ? -1 : run.status;
    captured = await waitForFile(target);
    if (!captured) {
      log.push('case=' + item.id + ' attempt=' + attempts + ' exit=' + lastExit + ' result=missing_png');
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  }

  if (!captured) {
    failed += 1;
    log.push('case=' + item.id + ' file=' + item.shot + ' result=failed');
    process.stderr.write('截图失败：' + item.id + ' exit=' + lastExit + '\n');
    continue;
  }

  const png = readFileSync(target);
  const signature = png.subarray(0, 8).toString('hex');
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const digest = createHash('sha256').update(png).digest('hex').slice(0, 16);
  const okSignature = signature === '89504e470d0a1a0a';
  const okSize = width === item.width * SCALE && height === item.height * SCALE;
  log.push(
    'case=' + item.id +
    ' file=docs/screenshots/' + item.shot +
    ' viewport=' + item.width + 'x' + item.height +
    ' png=' + width + 'x' + height +
    ' bytes=' + png.length +
    ' sha256_16=' + digest +
    ' signature_ok=' + okSignature +
    ' size_ok=' + okSize +
    ' attempts=' + attempts,
  );
  if (!okSignature || !okSize) failed += 1;
}

for (const profile of profiles) {
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 2, retryDelay: 200 });
  } catch {
    // 浏览器子进程可能仍占用配置目录，清理失败不影响取证结果。
  }
}

log.push('cases=' + manifest.length + ' failed=' + failed);
writeFileSync(fileURLToPath(new URL('../docs/checks/screenshots.log', import.meta.url)), log.join('\n') + '\n');
process.stdout.write(log.join('\n') + '\n');
process.exit(failed === 0 ? 0 : 1);
