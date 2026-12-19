import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  mockGuests,
  singleCardCases,
  stripGuests,
  findCompanyById,
} from '../miniprogram/mock/guests.ts';
import { buildGuestViewModel, findContactFields } from '../miniprogram/components/podcast-guest-card/logic.ts';

const logoFile = (assetPath: string) =>
  fileURLToPath(new URL('../miniprogram' + assetPath, import.meta.url));

test('五种截图情况的数据齐备：5 张单卡 + 1 组横向滚动', () => {
  assert.equal(singleCardCases.length, 5);
  assert.deepEqual(singleCardCases.map((item) => item.id), ['case-01', 'case-02', 'case-03', 'case-04', 'case-05']);
  assert.equal(stripGuests.length, 4);
  const l1 = buildGuestViewModel(mockGuests.l1Member);
  assert.equal(l1.displayName, '顾明溪');
  assert.equal(l1.showCertBadge, true);
  assert.equal(l1.certBadgeText, 'L1');
  assert.equal(l1.capabilityTags.length, 3);
  assert.equal(l1.canNavigate, true);
});

test('case-01 完整信息：4 个标签、L2 徽章、可跳转', () => {
  const vm = buildGuestViewModel(mockGuests.fullProfile);
  assert.equal(vm.displayName, '林知远');
  assert.equal(vm.capabilityTags.length, 4);
  assert.equal(vm.capabilityOverflowLabel, '');
  assert.equal(vm.certBadgeText, 'L2');
  assert.equal(vm.canNavigate, true);
  assert.equal(vm.showActionSlot, true);
});

test('case-02 非会员：只有显示名与头衔', () => {
  const vm = buildGuestViewModel(mockGuests.nonMember);
  assert.equal(vm.displayName, '周砚舟');
  assert.equal(vm.title, '独立品牌顾问');
  assert.equal(vm.hasCompany, false);
  assert.equal(vm.showRoleTag, false);
  assert.equal(vm.showActionSlot, false);
  assert.equal(vm.showCertBadge, false);
});

test('case-03 L0 未认证：企业信息齐全但无徽章', () => {
  const vm = buildGuestViewModel(mockGuests.unverified);
  assert.equal(vm.hasCompany, true);
  assert.equal(vm.companyShortName, '青桥供应链');
  assert.equal(vm.showCertBadge, false);
  assert.equal(vm.certBadgeText, '');
  assert.equal(vm.capabilityTags.length, 3);
});

test('case-04 标签超 5 个：前 5 个 + 「+2」', () => {
  const vm = buildGuestViewModel(mockGuests.richCapability);
  assert.equal(vm.capabilityTags.length, 5);
  assert.equal(vm.capabilityOverflowLabel, '+2');
  assert.equal(vm.certBadgeText, 'L3');
});

test('横向滚动：主持人卡片不渲染 action slot，其余渲染', () => {
  const vms = stripGuests.map((guest) => buildGuestViewModel(guest));
  assert.equal(vms.length, 4);
  assert.equal(vms[0].role, 'host');
  assert.equal(vms[0].showActionSlot, false);
  assert.equal(vms[1].showActionSlot, true);
  assert.equal(vms[2].role, 'onstage');
  assert.equal(vms[2].showActionSlot, true);
  assert.equal(vms[3].hasCompany, true);
});

test('mock 中的 logo 文件真实存在', () => {
  for (const guest of Object.values(mockGuests)) {
    const logo = guest.company?.logo;
    if (!logo) continue;
    assert.equal(existsSync(logoFile(logo)), true, '缺少 logo 文件 ' + logo);
  }
});

test('mock 不含联系方式、邮箱与外部链接', () => {
  const text = JSON.stringify(mockGuests);
  assert.deepEqual(findContactFields(mockGuests), []);
  assert.equal(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/.test(text), false);
  assert.equal(/\d{11}/.test(text), false);
  assert.equal(/https?:/.test(text), false);
});

test('能力卡页按 company_id 回查企业', () => {
  const company = findCompanyById('c-8801');
  assert.equal(company?.short_name, '海岚资本');
  assert.equal(company?.cert_level, 'L2');
  assert.equal(findCompanyById('c-0000'), null);
  assert.equal(findCompanyById(''), null);
});
