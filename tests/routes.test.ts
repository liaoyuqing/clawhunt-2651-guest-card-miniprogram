import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROUTES, companyCardUrl, readCompanyId } from '../miniprogram/config/routes.ts';

test('企业能力卡路由只在一处定义，且指向 pages 目录', () => {
  assert.equal(ROUTES.companyCard, '/pages/company-card/index');
  assert.equal(ROUTES.companyCard.startsWith('/pages/'), true);
  assert.equal(ROUTES.companyCard.endsWith('/index'), true);
});

test('路由表与 app.json 的页面清单一致', () => {
  const app = JSON.parse(readFileSync(new URL('../miniprogram/app.json', import.meta.url), 'utf8'));
  const pages: string[] = app.pages;
  assert.equal(pages.includes(ROUTES.companyCard.replace(/^\//, '')), true);
  assert.equal(pages.length, 2);
});

test('companyCardUrl 拼接 company_id 查询参数', () => {
  assert.equal(companyCardUrl('c-8801'), '/pages/company-card/index?company_id=c-8801');
  assert.equal(companyCardUrl('  c-8801  '), '/pages/company-card/index?company_id=c-8801');
});

test('companyCardUrl 对特殊字符做编码，且不产生双斜杠', () => {
  const url = companyCardUrl('c 1/2&x');
  assert.equal(url, '/pages/company-card/index?company_id=c%201%2F2%26x');
  assert.equal(url.includes('//'), false);
});

test('company_id 为空时返回空串，调用方据此不跳转', () => {
  assert.equal(companyCardUrl(''), '');
  assert.equal(companyCardUrl('   '), '');
});

test('readCompanyId 解码查询参数并 trim', () => {
  assert.equal(readCompanyId({ company_id: 'c%2D8801' }), 'c-8801');
  assert.equal(readCompanyId({ company_id: '  c-9  ' }), 'c-9');
  assert.equal(readCompanyId({}), '');
  assert.equal(readCompanyId(undefined), '');
});
