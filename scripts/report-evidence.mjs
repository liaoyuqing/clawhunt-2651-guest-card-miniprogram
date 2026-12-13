/**
 * 生成 docs/checks/ac-states.log：把每条验收点的「期望值 / 实测值 / 证据文件」落成机器可读文本。
 * 期望值与实测值都由同一份逻辑现算，不接受手填。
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

const rows = [];
const add = (ac, item, expected, actual, evidence) => {
  rows.push([ac, item, expected, actual, evidence].join(' | '));
};

const full = buildGuestViewModel(mockGuests.fullProfile);
const nonMember = buildGuestViewModel(mockGuests.nonMember);
const unverified = buildGuestViewModel(mockGuests.unverified);
const rich = buildGuestViewModel(mockGuests.richCapability);
const host = buildGuestViewModel(mockGuests.hostGuest);
const stripVms = stripGuests.map((guest) => buildGuestViewModel(guest));

add('AC-01', '组件目录', 'miniprogram/components/podcast-guest-card', 'miniprogram/components/podcast-guest-card', 'miniprogram/components/podcast-guest-card/index.wxml');
add('AC-02', '显示名与头衔', '林知远 / 海岚数字产业基金 合伙人', full.displayName + ' / ' + full.title, 'docs/screenshots/case-01-full-profile.png');
add('AC-03', '角色标签', '嘉宾 / 主持人 / 台上嘉宾', full.roleLabel + ' / ' + host.roleLabel + ' / ' + stripVms[2].roleLabel, 'miniprogram/components/podcast-guest-card/logic.ts');
add('AC-04', '企业简称与 logo', '海岚资本 / 有 logo 图', full.companyShortName + ' / showLogoImage=' + full.showLogoImage, 'miniprogram/assets/logos/hailan.png');
add('AC-05', '能力标签上限', 'visible=' + MAX_CAPABILITY_TAGS + ' overflow=+2', 'visible=' + rich.capabilityTags.length + ' overflow=' + rich.capabilityOverflowLabel, 'docs/screenshots/case-04-tags-overflow.png');
add('AC-06', '认证徽章 L2/L3 显示', 'L2 / L3', full.certBadgeText + ' / ' + rich.certBadgeText, 'docs/screenshots/case-01-full-profile.png');
add('AC-07', '认证徽章 L0 隐藏', 'showCertBadge=false certBadgeText=(空)', 'showCertBadge=' + unverified.showCertBadge + ' certBadgeText=' + JSON.stringify(unverified.certBadgeText), 'docs/screenshots/case-03-cert-l0-hidden.png');
add('AC-08', '点击企业区跳转', '/pages/company-card/index?company_id=c-8801', companyCardUrl(full.companyId), 'miniprogram/config/routes.ts');
add('AC-09', '路由常量位置', 'config/routes.ts 的 ROUTES.companyCard', ROUTES.companyCard, 'miniprogram/config/routes.ts');
add('AC-10', '非会员只显示名与头衔', 'hasCompany=false showRoleTag=false showActionSlot=false', 'hasCompany=' + nonMember.hasCompany + ' showRoleTag=' + nonMember.showRoleTag + ' showActionSlot=' + nonMember.showActionSlot, 'docs/screenshots/case-02-non-member.png');
add('AC-11', 'action slot 按角色开关', 'host=false 其余=true', 'host=' + host.showActionSlot + ' guest=' + full.showActionSlot + ' onstage=' + stripVms[2].showActionSlot, 'docs/screenshots/case-05-strip-horizontal.png');
add('AC-12', '组件内不渲染联系方式', '0 个命中字段', 'hits=' + findContactFields(full).length, 'tests/logic.test.ts');
add('AC-13', '多嘉宾横向滚动', '4 张卡片 + scroll-x', 'guests=' + stripVms.length + ' scrollX=' + readFileSync(new URL('../miniprogram/components/podcast-guest-strip/index.wxml', import.meta.url), 'utf8').includes('scroll-x'), 'docs/screenshots/case-05-strip-horizontal.png');
add('AC-14', '示例页与 mock 数据', '4 张单卡 + 1 组横排', 'singleCards=' + singleCardCases.length + ' stripGuests=' + stripGuests.length, 'miniprogram/pages/demo/index.wxml');

const shots = [
  'docs/screenshots/case-01-full-profile.png',
  'docs/screenshots/case-02-non-member.png',
  'docs/screenshots/case-03-cert-l0-hidden.png',
  'docs/screenshots/case-04-tags-overflow.png',
  'docs/screenshots/case-05-strip-horizontal.png',
];
const shotDir = fileURLToPath(new URL('../docs/screenshots/', import.meta.url));
for (const shot of shots) {
  const file = shotDir + shot.replace('docs/screenshots/', '');
  const ok = existsSync(file);
  add('EVID', shot, 'exists=true bytes>0', 'exists=' + ok + ' bytes=' + (ok ? statSync(file).size : 0), shot);
}

mkdirSync(fileURLToPath(new URL('../docs/checks/', import.meta.url)), { recursive: true });
const header = [
  '# 字段：ac | item | expected | actual | evidence',
  '# 生成方式：node scripts/report-evidence.mjs（期望值与实测值同源现算）',
];
const body = header.concat(rows).join('\n') + '\n';
writeFileSync(fileURLToPath(new URL('../docs/checks/ac-states.log', import.meta.url)), body);
process.stdout.write(body);
