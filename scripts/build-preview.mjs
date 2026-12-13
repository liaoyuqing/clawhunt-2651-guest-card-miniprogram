/**
 * 生成等效 HTML 预览页，用于截图取证。
 *
 * 说明：本仓库交付的是微信原生小程序组件，WXML/WXSS 不能直接被浏览器渲染；
 * 预览页用同一份视图模型（logic.ts）与同一份 WXSS（rpx 按 1rpx = 0.5px 折算）转写，
 * 结构与 index.wxml 一一对应，目的是给评审一个可看的静态画面。
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { buildGuestViewModel, buildGuestViewModels } from '../miniprogram/components/podcast-guest-card/logic.ts';
import { mockGuests, singleCardCases, stripGuests } from '../miniprogram/mock/guests.ts';

const cardWxss = readFileSync(new URL('../miniprogram/components/podcast-guest-card/index.wxss', import.meta.url), 'utf8');
const stripWxss = readFileSync(new URL('../miniprogram/components/podcast-guest-strip/index.wxss', import.meta.url), 'utf8');
const appWxss = readFileSync(new URL('../miniprogram/app.wxss', import.meta.url), 'utf8');
const demoWxss = readFileSync(new URL('../miniprogram/pages/demo/index.wxss', import.meta.url), 'utf8');

const toPx = (text) => text.replace(/(-?\d+(?:\.\d+)?)rpx/g, (_, value) => String(Number(value) * 0.5) + 'px');

const baseCss = [
  '* { box-sizing: border-box; }',
  'html, body { margin: 0; padding: 0; }',
  'body { width: 375px; background: #f5f6f7; }',
  'img { display: block; }',
  '.page { padding: 14px 0 0; }',
  '.caption { display: flex; align-items: baseline; gap: 8px; margin: 0 16px 12px; }',
  '.caption__id { flex: 0 0 auto; font-size: 11px; font-weight: 600; letter-spacing: 0.4px; color: #0052d9; white-space: nowrap; }',
  '.caption__label { font-size: 12px; line-height: 18px; color: rgba(0, 0, 0, 0.55); }',
  '.stage { padding: 0 16px 24px; }',
  '.stage--flush { padding: 0 0 24px; }',
  '.note { margin: 14px 16px 0; font-size: 10px; line-height: 16px; color: rgba(0, 0, 0, 0.3); }',
].join('\n');

const css = [baseCss, toPx(appWxss), toPx(cardWxss), toPx(stripWxss), toPx(demoWxss)].join('\n');

const esc = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function renderCard(guest, options = {}) {
  const vm = buildGuestViewModel(guest);
  const parts = [];
  if (!vm.displayName) return '';
  parts.push('<div class="guest-card guest-card--' + vm.role + '">');
  parts.push('  <div class="guest-card__head">');
  parts.push('    <div class="guest-card__identity">');
  parts.push('      <span class="guest-card__name">' + esc(vm.displayName) + '</span>');
  if (vm.title) parts.push('      <span class="guest-card__title">' + esc(vm.title) + '</span>');
  parts.push('    </div>');
  if (vm.showRoleTag) parts.push('    <span class="guest-card__role">' + esc(vm.roleLabel) + '</span>');
  parts.push('  </div>');
  if (vm.hasCompany) {
    parts.push('  <div class="guest-card__company">');
    if (vm.showLogoImage) {
      parts.push('    <img class="guest-card__logo-img" src="' + esc(vm.logoUrl.replace(/^\//, '')) + '" alt="企业标识">');
    } else {
      parts.push('    <div class="guest-card__logo-text"><span>' + esc(vm.logoInitials) + '</span></div>');
    }
    parts.push('    <div class="guest-card__company-main">');
    parts.push('      <span class="guest-card__company-name">' + esc(vm.companyShortName) + '</span>');
    if (vm.hasCapabilityTags) {
      parts.push('      <div class="guest-card__tags">');
      for (const tag of vm.capabilityTags) parts.push('        <span class="guest-card__tag">' + esc(tag) + '</span>');
      if (vm.capabilityOverflowLabel) parts.push('        <span class="guest-card__tag guest-card__tag--more">' + esc(vm.capabilityOverflowLabel) + '</span>');
      parts.push('      </div>');
    }
    parts.push('    </div>');
    if (vm.showCertBadge) parts.push('    <span class="guest-card__cert">' + esc(vm.certBadgeText) + '</span>');
    if (vm.canNavigate) parts.push('    <span class="guest-card__chevron">&rsaquo;</span>');
    parts.push('  </div>');
  }
  if (vm.showActionSlot && options.withSlot) {
    parts.push('  <div class="guest-card__action"><div class="demo__refer">引荐给会员</div></div>');
  }
  parts.push('</div>');
  return parts.join('\n');
}

function renderStrip(guests) {
  const vms = buildGuestViewModels(guests);
  const items = vms.map((vm, index) => {
    return '    <div class="guest-strip__item">' + renderCard(guests[index]).replace(/\n/g, '\n    ') + '</div>';
  });
  return [
    '<div class="guest-strip">',
    '  <div class="guest-strip__track">',
    ...items,
    '  </div>',
    '</div>',
  ].join('\n');
}

function page(title, captionId, captionLabel, body, stageClass = 'stage') {
  return [
    '<!doctype html>',
    '<html lang="zh-CN">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=375, initial-scale=1">',
    '<title>' + esc(title) + '</title>',
    '<style>',
    css,
    '</style>',
    '</head>',
    '<body>',
    '<div class="page">',
    '  <div class="caption"><span class="caption__id">' + esc(captionId) + '</span><span class="caption__label">' + esc(captionLabel) + '</span></div>',
    '  <div class="' + stageClass + '">',
    body,
    '  </div>',
    '  <div class="note">等效 HTML 预览：视图模型与 WXSS 与小程序组件同源，仅将 rpx 折算为像素。</div>',
    '</div>',
    '</body>',
    '</html>',
  ].join('\n');
}

const outDir = fileURLToPath(new URL('../docs/preview/', import.meta.url));
const shotAssetDir = fileURLToPath(new URL('../docs/preview/assets/logos/', import.meta.url));
mkdirSync(shotAssetDir, { recursive: true });
for (const name of ['hailan.png', 'qingqiao.png', 'beizhi.png']) {
  copyFileSync(fileURLToPath(new URL('../miniprogram/assets/logos/' + name, import.meta.url)), shotAssetDir + name);
}

const CASE_HEIGHTS = { 'case-01': 360, 'case-02': 230, 'case-03': 336, 'case-04': 344, 'case-05': 344 };
const SHOT_NAMES = {
  'case-01': 'case-01-full-profile.png',
  'case-02': 'case-02-non-member.png',
  'case-03': 'case-03-cert-l0-hidden.png',
  'case-04': 'case-04-tags-overflow.png',
  'case-05': 'case-05-strip-horizontal.png',
};

const cases = singleCardCases.map((item, index) => ({
  file: 'case-0' + (index + 1) + '.html',
  id: item.id,
  label: item.label,
  html: page('嘉宾卡 ' + item.id, item.id, item.label, renderCard(item.guest, { withSlot: true })),
}));

const stripLabel = '多位嘉宾横向滚动：4 张卡片横向排列，主持人卡片不渲染 action slot';
cases.push({
  file: 'case-05.html',
  id: 'case-05',
  label: stripLabel,
  html: page('嘉宾卡 case-05', 'case-05', stripLabel, renderStrip(stripGuests), 'stage stage--flush'),
});

const manifest = [];
const log = [];
log.push('preview build: ' + cases.length + ' case pages, source css rpx->px factor 0.5');
for (const item of cases) {
  writeFileSync(outDir + item.file, item.html);
  manifest.push({
    id: item.id,
    page: item.file,
    shot: SHOT_NAMES[item.id],
    width: 375,
    height: CASE_HEIGHTS[item.id],
  });
  log.push('wrote docs/preview/' + item.file + ' bytes=' + Buffer.byteLength(item.html) + ' viewport=375x' + CASE_HEIGHTS[item.id]);
}
writeFileSync(outDir + 'manifest.json', JSON.stringify(manifest, null, 2) + '\n');

const gallery = [
  '<!doctype html>',
  '<html lang="zh-CN"><head><meta charset="utf-8"><title>嘉宾卡预览索引</title>',
  '<style>body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;margin:24px;color:#1f2329}',
  'li{margin:8px 0;font-size:14px}a{color:#0052d9}</style></head><body>',
  '<h1 style="font-size:18px">节目页嘉宾卡 · 等效预览索引</h1>',
  '<ul>',
  ...cases.map((item) => '<li><a href="' + item.file + '">' + esc(item.id + ' ' + item.label) + '</a></li>'),
  '</ul>',
  '<p style="font-size:12px;color:#646a73">截图由 scripts/capture.mjs 用无头浏览器按 375 像素宽、2 倍像素密度抓取，产物在 docs/screenshots/。</p>',
  '</body></html>',
].join('\n');
writeFileSync(outDir + 'index.html', gallery);
log.push('wrote docs/preview/index.html bytes=' + Buffer.byteLength(gallery));

mkdirSync(fileURLToPath(new URL('../docs/checks/', import.meta.url)), { recursive: true });
writeFileSync(fileURLToPath(new URL('../docs/checks/preview.log', import.meta.url)), log.join('\n') + '\n');
process.stdout.write(log.join('\n') + '\n');