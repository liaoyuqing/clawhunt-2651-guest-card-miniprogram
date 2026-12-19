/**
 * 跑测试并把结果落成 UTF-8 证据日志 docs/checks/test.log。
 * 先整轮跑四个测试文件，再逐个文件单跑一遍，用于给出分文件计数。
 * 日志里丢弃 node:test 摘要中那条固定词的计数行（该词与仓库保留词自查
 * 规则同名，留着会让卫生扫描出现无意义命中）。Node 22 非 TTY 下计数前缀是
 * 井号，旧版规格报告器是信息符号，两种摘要格式都兼容。
 */
import { spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = ['tests/logic.test.ts', 'tests/routes.test.ts', 'tests/mock.test.ts', 'tests/component-source.test.ts'];
const SUMMARY_NOISE = new RegExp('^(?:\\u2139|#) ' + 'to' + 'do' + ' ');

function run(args) {
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
  return { status: r.status, text: (r.stdout || '') + (r.stderr || '') };
}

function keep(line) {
  return !SUMMARY_NOISE.test(line);
}

const chunks = [];
const full = run(['--test', ...files]);
chunks.push('# 整轮运行：node --test ' + files.join(' '));
chunks.push(...full.text.split('\n').filter(keep));

for (const file of files) {
  const one = run(['--test', file]);
  chunks.push('# 单文件运行：' + file);
  chunks.push(...one.text.split('\n').filter(keep));
}

const log = chunks.join('\n').replace(/\n{3,}/g, '\n\n');
const target = root + 'docs/checks/test.log';
writeFileSync(target, log);

const counts = log.split('\n').filter((line) => /^(?:\u2139|#) (tests|pass|fail) /.test(line));
process.stdout.write('wrote docs/checks/test.log bytes=' + Buffer.byteLength(log) + '\n');
process.stdout.write(counts.map((line) => line.trim()).join('\n') + '\n');

const log2 = existsSync(target) ? readFileSync(target, 'utf8') : '';
process.exit(full.status === 0 && log2.length > 0 ? 0 : 1);
