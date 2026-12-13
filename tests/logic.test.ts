import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CAPABILITY_TAGS,
  ROLE_LABELS,
  CERT_LEVELS,
  CONTACT_FIELD_NAMES,
  buildGuestViewModel,
  buildGuestViewModels,
  buildLogoInitials,
  findContactFields,
  foldCapabilityTags,
  normalizeCapabilityTags,
  normalizeCertLevel,
  normalizeRole,
} from '../miniprogram/components/podcast-guest-card/logic.ts';

const member = {
  display_name: '林知远',
  title: '海岚数字产业基金 合伙人',
  role: 'guest',
  company: {
    company_id: 'c-8801',
    short_name: '海岚资本',
    logo: '/assets/logos/hailan.png',
    capability_tags: ['产业基金', '并购顾问', '跨境合规', '投后管理'],
    cert_level: 'L2',
  },
};

test('角色枚举：guest/host/onstage 各自中文标签', () => {
  assert.equal(ROLE_LABELS.guest, '嘉宾');
  assert.equal(ROLE_LABELS.host, '主持人');
  assert.equal(ROLE_LABELS.onstage, '台上嘉宾');
  assert.equal(normalizeRole('host'), 'host');
  assert.equal(normalizeRole('OnStage'), 'onstage');
});

test('未知角色回退为 guest，不抛错', () => {
  assert.equal(normalizeRole('moderator'), 'guest');
  assert.equal(normalizeRole(undefined), 'guest');
  assert.equal(normalizeRole(42), 'guest');
});

test('认证等级归一：大小写与 L 前缀都接受', () => {
  assert.equal(normalizeCertLevel('l2'), 'L2');
  assert.equal(normalizeCertLevel('3'), 'L3');
  assert.equal(normalizeCertLevel(' L0 '), 'L0');
});

test('认证等级枚举四档，L0 不显示徽章', () => {
  assert.equal(CERT_LEVELS.L0.showBadge, false);
  assert.equal(CERT_LEVELS.L0.badgeText, '');
  for (const level of ['L1', 'L2', 'L3'] as const) {
    assert.equal(CERT_LEVELS[level].showBadge, true);
    assert.equal(CERT_LEVELS[level].badgeText, level);
  }
});

test('未知等级不显示徽章', () => {
  assert.equal(normalizeCertLevel('L9'), null);
  assert.equal(normalizeCertLevel(''), null);
  const vm = buildGuestViewModel({ ...member, company: { ...member.company, cert_level: 'L9' } });
  assert.equal(vm.showCertBadge, false);
  assert.equal(vm.certBadgeText, '');
  assert.equal(vm.certBadgeLabel, '');
});

test('默认参数：空输入不崩溃且全部字段为空值', () => {
  const vm = buildGuestViewModel(undefined);
  assert.equal(vm.displayName, '');
  assert.equal(vm.title, '');
  assert.equal(vm.hasCompany, false);
  assert.equal(vm.showRoleTag, false);
  assert.equal(vm.showActionSlot, false);
  assert.deepEqual(vm.capabilityTags, []);
  assert.equal(buildGuestViewModel(null).displayName, '');
});

test('完整嘉宾：显示名、头衔、角色标签、企业简称、logo、L2 徽章', () => {
  const vm = buildGuestViewModel(member);
  assert.equal(vm.displayName, '林知远');
  assert.equal(vm.title, '海岚数字产业基金 合伙人');
  assert.equal(vm.roleLabel, '嘉宾');
  assert.equal(vm.showRoleTag, true);
  assert.equal(vm.hasCompany, true);
  assert.equal(vm.companyShortName, '海岚资本');
  assert.equal(vm.showLogoImage, true);
  assert.equal(vm.showCertBadge, true);
  assert.equal(vm.certBadgeText, 'L2');
  assert.equal(vm.certBadgeLabel, '认证等级 L2 认证会员');
  assert.equal(vm.canNavigate, true);
});

test('非会员嘉宾：company 为空时只保留显示名与头衔', () => {
  const vm = buildGuestViewModel({ display_name: '周砚舟', title: '独立品牌顾问', role: 'guest', company: null });
  assert.equal(vm.displayName, '周砚舟');
  assert.equal(vm.title, '独立品牌顾问');
  assert.equal(vm.hasCompany, false);
  assert.equal(vm.showRoleTag, false);
  assert.equal(vm.showCertBadge, false);
  assert.equal(vm.showActionSlot, false);
  assert.equal(vm.canNavigate, false);
  assert.deepEqual(vm.capabilityTags, []);
});

test('空企业对象与空数组同样算非会员', () => {
  assert.equal(buildGuestViewModel({ display_name: 'A', company: {} }).hasCompany, false);
  assert.equal(buildGuestViewModel({ display_name: 'A', company: { capability_tags: [] } }).hasCompany, false);
  assert.equal(buildGuestViewModel({ display_name: 'A' }).hasCompany, false);
});

test('能力标签最多 5 个，超出部分计数为 +N', () => {
  assert.equal(MAX_CAPABILITY_TAGS, 5);
  assert.deepEqual(foldCapabilityTags(['a', 'b', 'c']).visible, ['a', 'b', 'c']);
  assert.equal(foldCapabilityTags(['a', 'b', 'c']).overflowLabel, '');

  const six = foldCapabilityTags(['t1', 't2', 't3', 't4', 't5', 't6']);
  assert.equal(six.visible.length, 5);
  assert.equal(six.hiddenCount, 1);
  assert.equal(six.overflowLabel, '+1');

  const seven = foldCapabilityTags(['t1', 't2', 't3', 't4', 't5', 't6', 't7']);
  assert.equal(seven.visible.length, 5);
  assert.equal(seven.overflowLabel, '+2');
});

test('标签清洗：去空白、去空串、去重且保持顺序', () => {
  assert.deepEqual(normalizeCapabilityTags([' 并购顾问 ', '并购顾问', '', '  ', '跨境合规']), ['并购顾问', '跨境合规']);
  assert.deepEqual(normalizeCapabilityTags(undefined), []);
  assert.deepEqual(normalizeCapabilityTags('不是一个数组'), []);
  assert.deepEqual(normalizeCapabilityTags([1, null, 'ok']), ['ok']);
});

test('标签渲染取前 5 个并带 +N 文案', () => {
  const vm = buildGuestViewModel({
    display_name: '许沐辰',
    role: 'guest',
    company: {
      company_id: 'c-8803',
      short_name: '北辰智库',
      capability_tags: ['产业研究', '政策解读', '园区规划', '招商引资', '企业培训', '数据洞察', '品牌策略'],
      cert_level: 'L3',
    },
  });
  assert.equal(vm.capabilityTags.length, 5);
  assert.equal(vm.capabilityTags[0], '产业研究');
  assert.equal(vm.capabilityTags[4], '企业培训');
  assert.equal(vm.capabilityOverflowLabel, '+2');
  assert.equal(vm.hasCapabilityTags, true);
  assert.equal(vm.certBadgeText, 'L3');
});

test('logo 缺失时生成文字方块，取简称前两个字符', () => {
  const vm = buildGuestViewModel({
    display_name: '陈书泊',
    company: { company_id: 'c-1', short_name: '青桥供应链', capability_tags: ['仓配一体'], cert_level: 'L1' },
  });
  assert.equal(vm.showLogoImage, false);
  assert.equal(vm.logoInitials, '青桥');
  assert.equal(buildLogoInitials(' 海 岚 资 本 '), '海岚');
  assert.equal(buildLogoInitials(''), '');
});

test('action slot：guest / onstage 渲染，host 不渲染', () => {
  assert.equal(buildGuestViewModel(member).showActionSlot, true);
  assert.equal(buildGuestViewModel({ ...member, role: 'host' }).showActionSlot, false);
  assert.equal(buildGuestViewModel({ ...member, role: 'onstage' }).showActionSlot, true);
});

test('host 卡片仍显示企业区，但 isHost 标记为真', () => {
  const vm = buildGuestViewModel({ ...member, role: 'host' });
  assert.equal(vm.isHost, true);
  assert.equal(vm.hasCompany, true);
  assert.equal(vm.roleLabel, '主持人');
});

test('企业 ID 为空时不能跳转，但仍显示企业区', () => {
  const vm = buildGuestViewModel({ ...member, company: { ...member.company, company_id: '' } });
  assert.equal(vm.hasCompany, true);
  assert.equal(vm.canNavigate, false);
  assert.equal(vm.displayName, '林知远');
});

test('视图模型字段白名单：不含任何联系方式键', () => {
  const vm = buildGuestViewModel(member);
  const keys = Object.keys(vm).sort();
  assert.deepEqual(keys, [
    'canNavigate',
    'capabilityOverflowLabel',
    'capabilityTags',
    'certBadgeLabel',
    'certBadgeText',
    'companyId',
    'companyShortName',
    'displayName',
    'hasCapabilityTags',
    'hasCompany',
    'isHost',
    'logoInitials',
    'logoUrl',
    'role',
    'roleLabel',
    'showActionSlot',
    'showCertBadge',
    'showLogoImage',
    'showRoleTag',
    'title',
  ]);
  for (const name of CONTACT_FIELD_NAMES) {
    assert.equal(keys.includes(name), false, '视图模型不应出现 ' + name);
  }
  assert.deepEqual(findContactFields(vm), []);
});

test('反向对照：输入带联系方式时，检测器能命中而视图模型仍不含', () => {
  const dirty = {
    ...member,
    phone: '138-0000-0000',
    wechat: 'lin-partner',
    company: { ...member.company, contact_email: 'partner@example.test' },
  };
  const hits = findContactFields(dirty);
  assert.deepEqual(hits.sort(), ['company.contact_email', 'phone', 'wechat']);
 
  const vm = buildGuestViewModel(dirty);
  assert.deepEqual(findContactFields(vm), []);
  const text = JSON.stringify(vm);
  assert.equal(text.includes('138-0000-0000'), false);
  assert.equal(text.includes('lin-partner'), false);
  assert.equal(text.includes('partner@example.test'), false);
});

test('多位嘉宾：批量转换保序、长度一致', () => {
  const list = buildGuestViewModels([member, { display_name: '周砚舟', company: null }, { ...member, role: 'host' }]);
  assert.equal(list.length, 3);
  assert.equal(list[0].displayName, '林知远');
  assert.equal(list[1].hasCompany, false);
  assert.equal(list[2].showActionSlot, false);
  assert.deepEqual(buildGuestViewModels([]), []);
});

test('输入被 trim，title 缺失时为空串而非未定义', () => {
  const vm = buildGuestViewModel({ display_name: '  林知远  ', title: '   ' });
  assert.equal(vm.displayName, '林知远');
  assert.equal(vm.title, '');
  assert.equal(vm.hasCompany, false);
});
