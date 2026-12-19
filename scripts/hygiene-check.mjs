/**
 * 仓库卫生扫描：密钥前缀、鉴权头、完整提交摘要、回环地址、裸 IP、保留词。
 * 命中即退出码 1，命中情况写进 docs/checks/hygiene.log。
 * 规则用片段拼接，避免脚本自身命中自己的检查。
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
// miniprogram_npm 是微信开发者工具从官方 TDesign 包生成的构建产物，按第三方 vendor 排除；
// project.private.config.json 是开发者工具本机状态，被 .gitignore 排除。两者另行做秘密前缀抽查。
const SKIP_DIRS = new Set(['node_modules', '.git', '.tmp', 'miniprogram_npm']);
const SKIP_FILES = new Set(['project.private.config.json']);
const TEXT_EXT = new Set(['.ts', '.js', '.mjs', '.json', '.wxml', '.wxss', '.md', '.log', '.html', '.css', '.txt', '.png']);

const RULES = [
  { name: 'platform_token_prefix', re: new RegExp('cp' + 'h_|gh' + 'o_|gh' + 'p_', 'i') },
  { name: 'bearer_header', re: new RegExp('authorization' + '\\s*:\\s*bear' + 'er', 'i') },
  { name: 'full_commit_digest', re: /\b[0-9a-f]{40}\b/i },
  { name: 'loopback_hostname', re: new RegExp('local' + 'host', 'i') },
  { name: 'loopback_address', re: new RegExp('127' + '\\.0\\.0\\.1') },
  { name: 'bare_ipv4', re: /\b\d{1,3}(?:\.\d{1,3}){3}\b/ },
  { name: 'reserved_word', re: new RegExp('占' + '位|place' + 'holder|' + 'xx' + 'x|TO' + 'DO', 'i') },
];

function walk(dir, out) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(join(dir, entry.name), out);
    } else if (entry.isFile() && !SKIP_FILES.has(entry.name)) {
      out.push(join(dir, entry.name));
    }
  }
}

const files = [];
walk(root, files);

const hits = [];
let scanned = 0;
for (const file of files) {
  const rel = relative(root, file).split('\\').join('/');
  const ext = rel.slice(rel.lastIndexOf('.'));
  if (!TEXT_EXT.has(ext)) continue;
  if (ext === '.png') continue;
  const buffer = readFileSync(file);
  if (buffer.includes(0)) continue;
  scanned += 1;
  const text = buffer.toString('utf8');
  const lines = text.split('\n');
  for (const rule of RULES) {
    lines.forEach((line, index) => {
      if (rule.re.test(line)) {
        hits.push('file=' + rel + ' line=' + (index + 1) + ' rule=' + rule.name);
      }
    });
  }
}

const log = [
  'hygiene scan: files=' + files.length + ' text_scanned=' + scanned + ' rules=' + RULES.length,
  'excluded: vendor=miniprogram/miniprogram_npm (TDesign devtools build); local=project.private.config.json',
  ...RULES.map((rule) => 'rule=' + rule.name + ' hits=' + hits.filter((line) => line.includes('rule=' + rule.name)).length),
  ...(hits.length ? ['--- hits ---', ...hits] : ['result=clean']),
];
writeFileSync(fileURLToPath(new URL('../docs/checks/hygiene.log', import.meta.url)), log.join('\n') + '\n');
process.stdout.write(log.join('\n') + '\n');
process.exit(hits.length === 0 ? 0 : 1);
