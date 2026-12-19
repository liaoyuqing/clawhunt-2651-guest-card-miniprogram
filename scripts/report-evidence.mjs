/**
 * 生成 docs/checks/ac-states.log：验收点 / 返修项 x 期望值 x 本仓库实测值 / 证据文件。
 * 视图模型、路由、mock 与清单均由同一次运行现算；真实运行实例取自开发者工具落盘的脱敏探针。
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  buildGuestViewModel,
  findContactFields,
  MAX_CAPABILITY_TAGS,
} from '../miniprogram/components/podcast-guest-card/logic.ts';
import { mockGuests, singleCardCases, stripGuests } from '../miniprogram/mock/guests.ts';
import { ROUTES, companyCardUrl } from '../miniprogram/config/routes.ts';

const root = new URL('../', import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), 'utf8');
const rootPath = fileURLToPath(root);
const rows = [];
const add = (ac, item, expected, actual, evidence) => {
  rows.push([ac, item, expected, actual, evidence].join(' | '));
};

const full = buildGuestViewModel(mockGuests.fullProfile);
const nonMember = buildGuestViewModel(mockGuests.nonMember);
const unverified = buildGuestViewModel(mockGuests.unverified);
const rich = buildGuestViewModel(mockGuests.richCapability);
const host = buildGuestViewModel(mockGuests.hostGuest);
const l1 = buildGuestViewModel(mockGuests.l1Member);
const stripVms = stripGuests.map((guest) => buildGuestViewModel(guest));
const cardWxml = read('miniprogram/components/podcast-guest-card/index.wxml');
const cardJson = JSON.parse(read('miniprogram/components/podcast-guest-card/index.json'));
const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));

add('AC-01', '组件目录', 'miniprogram/components/podcast-guest-card', 'exists=' + existsSync(new URL('miniprogram/components/podcast-guest-card/index.wxml', root)), 'miniprogram/components/podcast-guest-card/index.wxml');
add('AC-02', '显示名与头衔', '林知远 / 海岚数字产业基金 合伙人', full.displayName + ' / ' + full.title, 'docs/screenshots/l2-member.png');
add('AC-03', '角色标签', '嘉宾 / 主持人 / 台上嘉宾', full.roleLabel + ' / ' + host.roleLabel + ' / ' + stripVms[2].roleLabel, 'miniprogram/components/podcast-guest-card/logic.ts');
add('AC-04', '企业简称与 logo', '海岚资本 / 有 logo 图', full.companyShortName + ' / showLogoImage=' + full.showLogoImage, 'docs/screenshots/l2-member.png');
add('AC-05', '能力标签上限', 'visible=' + MAX_CAPABILITY_TAGS + ' overflow=+2', 'visible=' + rich.capabilityTags.length + ' overflow=' + rich.capabilityOverflowLabel, 'docs/screenshots/l3-member.png');
add('AC-06', '认证徽章 L1/L2/L3 显示', 'L1 / L2 / L3', l1.certBadgeText + ' / ' + full.certBadgeText + ' / ' + rich.certBadgeText, 'docs/screenshots/l1-member.png, l2-member.png, l3-member.png');
add('AC-07', '认证徽章 L0 隐藏', 'showCertBadge=false certBadgeText=(空)', 'showCertBadge=' + unverified.showCertBadge + ' certBadgeText=' + JSON.stringify(unverified.certBadgeText), 'docs/screenshots/l0-unverified.png');
add('AC-08', '点击企业区跳转', '/pages/company-card/index?company_id=c-8801', companyCardUrl(full.companyId), 'miniprogram/config/routes.ts + docs/checks/devtools-run.log');
add('AC-09', '路由常量位置', 'config/routes.ts 的 ROUTES.companyCard', ROUTES.companyCard, 'miniprogram/config/routes.ts');
add('AC-10', '非会员只显示名与头衔', 'hasCompany=false showRoleTag=false showActionSlot=false', 'hasCompany=' + nonMember.hasCompany + ' showRoleTag=' + nonMember.showRoleTag + ' showActionSlot=' + nonMember.showActionSlot, 'docs/screenshots/non-member.png');
add('AC-11', 'action slot 按角色开关', 'host=false 其余=true', 'host=' + host.showActionSlot + ' guest=' + full.showActionSlot + ' onstage=' + stripVms[2].showActionSlot, 'docs/checks/runtime-host-no-slot.png + docs/checks/runtime-toast-l1.png');
add('AC-12', '组件内不渲染联系方式', '0 个命中字段', 'hits=' + findContactFields(full).length, 'tests/logic.test.ts');
add('AC-13', '多嘉宾横向滚动', '4 张卡片 + scroll-x', 'guests=' + stripVms.length + ' scrollX=' + read('miniprogram/components/podcast-guest-strip/index.wxml').includes('scroll-x'), 'docs/checks/runtime-strip-overview.png + runtime-strip-after-swipe.png');
add('AC-14', '示例页与 mock 数据', '5 张单卡 + 1 组横排', 'singleCards=' + singleCardCases.length + ' stripGuests=' + stripGuests.length, 'miniprogram/pages/demo/index.wxml');

const tdesignVersion = lock.packages['node_modules/tdesign-miniprogram']?.version;
add('R1-TD-01', 'TDesign 依赖声明与锁版', 'tdesign-miniprogram@1.18.1', 'package=' + pkg.dependencies['tdesign-miniprogram'] + ' lock=' + tdesignVersion, 'package.json + package-lock.json');
const using = cardJson.usingComponents || {};
add('R1-TD-02', 'usingComponents 声明', 't-tag + t-image + component=true', 't-tag=' + using['t-tag'] + ' t-image=' + using['t-image'] + ' component=' + cardJson.component, 'miniprogram/components/podcast-guest-card/index.json');
const built = ['tag/tag.json', 'image/image.json', 'icon/icon.json', 'common/style/index.wxss'];
const present = built.filter((rel) => existsSync(new URL('miniprogram/miniprogram_npm/tdesign-miniprogram/' + rel, root)));
add('R1-TD-03', '构建产物 miniprogram_npm', 'present=4/4', 'present=' + present.length + '/4', 'miniprogram/miniprogram_npm/tdesign-miniprogram/');
const tagOpen = (cardWxml.match(/<t-tag\b/g) || []).length;
const imageOpen = (cardWxml.match(/<t-image\b/g) || []).length;
const nativeImage = (cardWxml.match(/<image\b/g) || []).length;
add('R1-TD-04', '模板实际使用 TDesign', 't-tag>0 t-image>0 native-image=0', 't-tag=' + tagOpen + ' t-image=' + imageOpen + ' native-image=' + nativeImage, 'miniprogram/components/podcast-guest-card/index.wxml');
const runtime = JSON.parse(read('docs/checks/runtime-five-states.json'));
const tdTag = 'miniprogram_npm/tdesign-miniprogram/tag/tag';
const tdImage = 'miniprogram_npm/tdesign-miniprogram/image/image';
let tagInstances = 0, imageInstances = 0, mismatches = 0;
for (const state of Object.values(runtime)) {
  if (state.logo) { imageInstances += 1; if (state.logo.is !== tdImage) mismatches += 1; }
  const tags = state.tags.concat(state.more ? [state.more] : [], state.cert ? [state.cert] : []);
  for (const tag of tags) { tagInstances += 1; if (tag.is !== tdTag) mismatches += 1; }
}
add('R1-TD-05', '真实运行中的 TDesign 实例', '5 态；tag/image 匹配且 mismatches=0', 'states=' + Object.keys(runtime).length + ' tdesignTags=' + tagInstances + ' tdesignImages=' + imageInstances + ' mismatches=' + mismatches, 'docs/checks/runtime-five-states.json');
const certAttrs = (state) => state.cert ? [state.cert.data.theme, state.cert.data.variant, state.cert.data.size].join('/') : 'null';
add('R1-TD-06', '认证徽章运行时属性', 'L1/L2/L3=warning/outline/small；L0/非会员=null', 'L0=' + certAttrs(runtime.L0) + ' L1=' + certAttrs(runtime.L1) + ' L2=' + certAttrs(runtime.L2) + ' L3=' + certAttrs(runtime.L3) + ' nonmember=' + certAttrs(runtime.nonmember), 'docs/checks/runtime-five-states.json');

const shots = [
  ['docs/screenshots/l0-unverified.png', 'L0 未认证'],
  ['docs/screenshots/l1-member.png', 'L1 认证会员'],
  ['docs/screenshots/l2-member.png', 'L2 认证会员'],
  ['docs/screenshots/l3-member.png', 'L3 认证会员'],
  ['docs/screenshots/non-member.png', '非会员'],
];
for (const [shot, label] of shots) {
  const file = rootPath + shot;
  const exists = existsSync(file);
  let actual = 'exists=false';
  if (exists) {
    const bytes = readFileSync(file);
    const isPng = bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
    const width = isPng ? bytes.readUInt32BE(16) : 0;
    const height = isPng ? bytes.readUInt32BE(20) : 0;
    actual = 'exists=true png=' + isPng + ' size=' + width + 'x' + height + ' bytes=' + statSync(file).size;
  }
  add('EVID', label, '真实小程序截图 435x939 bytes>0', actual, shot);
}
const extras = ['docs/checks/runtime-five-states.json', 'docs/checks/runtime-host-no-slot.png', 'docs/checks/runtime-strip-overview.png', 'docs/checks/runtime-strip-after-swipe.png', 'docs/checks/runtime-toast-l1.png', 'docs/checks/badge-pixels.json', 'docs/checks/ocr-five-states.json'];
for (const rel of extras) {
  const file = rootPath + rel;
  const ok = existsSync(file);
  add('EVID', rel.replace('docs/checks/', ''), 'exists=true bytes>0', 'exists=' + ok + ' bytes=' + (ok ? statSync(file).size : 0), rel);
}

mkdirSync(new URL('docs/checks/', root), { recursive: true });
const header = [
  '# 字段：ac | item | expected | actual | evidence',
  '# 生成方式：node scripts/report-evidence.mjs（期望值与实测值同源现算；R1-TD-05/06 读取脱敏的真实运行探针）',
];
const body = header.concat(rows).join('\n') + '\n';
writeFileSync(new URL('docs/checks/ac-states.log', root), body);
process.stdout.write(body);
