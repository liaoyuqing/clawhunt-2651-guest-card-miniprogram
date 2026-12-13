import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (relative: string) =>
  readFileSync(new URL('../miniprogram/' + relative, import.meta.url), 'utf8');

const CARD = 'components/podcast-guest-card/';
const STRIP = 'components/podcast-guest-strip/';

test('组件声明：component 为 true，目录为 components/podcast-guest-card', () => {
  const meta = JSON.parse(read(CARD + 'index.json'));
  assert.equal(meta.component, true);
});

test('模板绑定全部取自视图模型', () => {
  const wxml = read(CARD + 'index.wxml');
  for (const binding of ['vm.displayName', 'vm.title', 'vm.roleLabel', 'vm.companyShortName', 'vm.logoUrl']) {
    assert.equal(wxml.includes(binding), true, '缺少绑定 ' + binding);
  }
  assert.equal(wxml.includes('vm.certBadgeText'), true);
  assert.equal(wxml.includes('vm.capabilityOverflowLabel'), true);
});

test('action slot 只在 showActionSlot 为真时渲染', () => {
  const wxml = read(CARD + 'index.wxml');
  assert.equal(wxml.includes('<slot name="action"></slot>'), true);
  assert.equal(wxml.includes('wx:if="{{vm.showActionSlot}}"'), true);
});

test('企业区绑定点击事件，跳转地址来自路由表而非字面量', () => {
  const wxml = read(CARD + 'index.wxml');
  assert.equal(wxml.includes('bindtap="onCompanyTap"'), true);
  assert.equal(wxml.includes('/pages/'), false);
  const script = read(CARD + 'index.ts');
  assert.equal(script.includes("from '../../config/routes'"), true);
  assert.equal(script.includes('companyCardUrl(vm.companyId)'), true);
  assert.equal(script.includes('wx.navigateTo'), true);
});

test('模板不出现任何联系方式字段', () => {
  const wxml = read(CARD + 'index.wxml');
  for (const field of ['phone', 'mobile', 'email', 'wechat', 'weixin', 'contact', 'tel']) {
    assert.equal(wxml.toLowerCase().includes(field), false, '模板出现 ' + field);
  }
});

test('样式基于 TDesign 设计变量，并提供等值兜底', () => {
  const wxss = read(CARD + 'index.wxss');
  assert.equal(wxss.includes('var(--td-brand-color'), true);
  assert.equal(wxss.includes('var(--td-bg-color-container'), true);
  const fallbackCount = (wxss.match(/var\(--td-[a-z-]+, #[0-9a-f]{6}\)/g) || []).length;
  assert.equal(fallbackCount >= 6, true, '兜底色数量不足：' + fallbackCount);
});

test('多嘉宾横向滚动：scroll-view 开启 scroll-x 与 flex 布局', () => {
  const wxml = read(STRIP + 'index.wxml');
  assert.equal(wxml.includes('<scroll-view'), true);
  assert.equal(wxml.includes('scroll-x'), true);
  assert.equal(wxml.includes('enable-flex'), true);
  assert.equal(wxml.includes('podcast-guest-card'), true);
  const meta = JSON.parse(read(STRIP + 'index.json'));
  assert.equal(meta.usingComponents['podcast-guest-card'], '../podcast-guest-card/index');
});

test('示例页同时引用单卡与横向滚动组件，并通过 slot 注入引荐按钮', () => {
  const meta = JSON.parse(read('pages/demo/index.json'));
  assert.equal(meta.usingComponents['podcast-guest-card'], '../../components/podcast-guest-card/index');
  assert.equal(meta.usingComponents['podcast-guest-strip'], '../../components/podcast-guest-strip/index');
  const wxml = read('pages/demo/index.wxml');
  assert.equal(wxml.includes('slot="action"'), true);
  assert.equal(wxml.includes('<podcast-guest-strip guests="{{stripGuests}}" />'), true);
});

test('跳转落点页存在并从 query 读取 company_id', () => {
  const script = read('pages/company-card/index.ts');
  assert.equal(script.includes('readCompanyId(query)'), true);
  assert.equal(script.includes('findCompanyById'), true);
  const wxml = read('pages/company-card/index.wxml');
  assert.equal(wxml.includes('company_id'), true);
});
