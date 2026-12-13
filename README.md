# 节目页嘉宾卡组件 · podcast-guest-card

会员空间平台「创始人播客栏目」模块的小程序自定义组件：展示嘉宾身份与企业能力，点击企业区域进入企业能力卡页。
本仓库同时带示例页、虚构 mock 数据、5 张情况截图与可复跑的证据脚本。

- 技术栈：微信原生小程序 + TypeScript；样式以 TDesign 小程序设计变量为基准（详见 `docs/design/tdesign-mapping.md`）
- 无 npm 运行时依赖：组件、示例页、测试与取证脚本都用仓库自带文件，克隆后可直接跑测试
- 数据全部虚构：人名、企业名、能力标签、logo 均为编造，与任何真实企业或个人无关

## 一、目录结构

```
miniprogram/
  app.json / app.ts / app.wxss / sitemap.json      小程序入口
  config/routes.ts                                路由常量（企业能力卡页路径只在这里定义）
  components/podcast-guest-card/                  本单组件：index.wxml / index.wxss / index.ts / index.json + logic.ts
  components/podcast-guest-strip/                 多嘉宾横向滚动容器
  pages/demo/                                     组件示例页（五种情况）
  pages/company-card/                             企业能力卡页（跳转落点）
  mock/guests.ts                                  虚构嘉宾与企业数据
  assets/logos/                                   虚构企业 logo（PNG，脚本可重生成）
tests/                                            44 条 node:test 用例
scripts/                                          预览、截图、测试日志、证据、卫生检查脚本
docs/
  preview/                                        等效 HTML 预览页 + manifest.json
  screenshots/                                    5 张截图（无头浏览器真实渲染）
  checks/                                         测试、截图、证据、卫生四类文本日志
  design/tdesign-mapping.md                       TDesign 变量与组件映射
```

## 二、环境与安装

| 用途 | 要求 |
| --- | --- |
| 跑测试 / 证据脚本 | Node 22.18 以上（使用内置 TypeScript 类型剥离与 node:test） |
| 真机 / 模拟器运行组件 | 微信开发者工具（导入仓库根目录即可，`project.config.json` 已指向 `miniprogram/`） |
| 截图取证 | 本机已安装 Edge 或 Chrome；可用环境变量 `EDGE_PATH` 指定可执行文件 |

安装步骤：**无需执行 npm install**。仓库不含 npm 依赖，`package.json` 只提供命令脚本。

## 三、运行与验证

```
npm test              跑 44 条单元测试（视图模型、路由、mock、源码结构）
npm run test:log      同上，并把整轮与分文件的逐条结果写进 docs/checks/test.log
npm run preview       生成 docs/preview 的 5 个等效预览页与 manifest.json
npm run shots         用无头浏览器把预览页截成 docs/screenshots/*.png
npm run evidence      生成 docs/checks/ac-states.log（期望值与实测值同源现算）
npm run hygiene       卫生扫描：密钥前缀 / 鉴权头 / 完整提交摘要 / 回环地址 / 裸 IP / 保留词
npm run verify        依次执行 logos → test → preview → shots → evidence → hygiene
```

预期输出（真实运行结果，完整日志见 `docs/checks/`）：

```
$ npm test
ℹ tests 44
ℹ pass 44
ℹ fail 0

$ npm run shots
case=case-01 file=docs/screenshots/case-01-full-profile.png viewport=375x360 png=750x720 bytes=52482 ...
case=case-02 file=docs/screenshots/case-02-non-member.png viewport=375x230 png=750x460 bytes=27450 ...
case=case-03 file=docs/screenshots/case-03-cert-l0-hidden.png viewport=375x336 png=750x672 bytes=46858 ...
case=case-04 file=docs/screenshots/case-04-tags-overflow.png viewport=375x344 png=750x688 bytes=48709 ...
case=case-05 file=docs/screenshots/case-05-strip-horizontal.png viewport=375x344 png=750x688 bytes=51598 ...
cases=5 failed=0

$ npm run hygiene
rule=platform_token_prefix hits=0
rule=bearer_header hits=0
rule=full_commit_digest hits=0
rule=loopback_hostname hits=0
rule=loopback_address hits=0
rule=bare_ipv4 hits=0
rule=reserved_word hits=0
result=clean
```

## 四、在微信开发者工具中打开

1. 导入本仓库根目录（不要只导入 `miniprogram/`），项目配置已设 `miniprogramRoot` 为 `miniprogram/`。
2. 详情 → 本地设置 → 勾选「将 JS 编译成 ES5」「启用增强编译」；TypeScript 编译插件已在 `project.config.json` 的 `useCompilerPlugins` 中开启，无需额外配置。
3. 无需「构建 npm」：本组件不依赖 npm 包。
4. 打开页面 `pages/demo/index`，即可看到五种情况；点企业区域会跳到 `pages/company-card/index`，地址栏可见 `company_id`。

## 五、组件 API

### 属性 `guest`（Object）

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| display_name | string | 是 | 嘉宾显示名 |
| title | string | 否 | 头衔；为空则只显示显示名 |
| role | guest \| host \| onstage | 否 | 缺省 guest；未知值按 guest 处理 |
| company | object \| null | 否 | 会员企业；为空表示非会员嘉宾 |
| company.company_id | string | 是 | 企业主键，用于跳转参数 |
| company.short_name | string | 是 | 企业简称，卡片上展示 |
| company.logo | string | 否 | 企业标识图；缺省时用简称前两字兜底 |
| company.capability_tags | string[] | 否 | 能力标签，最多展示 5 个 |
| company.cert_level | string | 否 | 认证等级 L0/L1/L2/L3，枚举以会员数据模块为准 |

### slot `action`

引荐按钮由页面注入，组件只负责留位置：

```html
<podcast-guest-card guest="{{guest}}">
  <view slot="action" class="refer">引荐给会员</view>
</podcast-guest-card>
```

`role=host` 时不渲染该 slot；`company` 为空的非会员卡片同样不渲染（没有可引荐的企业）。

### 行为矩阵（由 `logic.ts` 统一判定，模板只取值）

| 输入 | 角色标签 | 企业区 | 能力标签 | 认证徽章 | action slot |
| --- | --- | --- | --- | --- | --- |
| company 有值，role=guest | 显示「嘉宾」 | 显示 | 最多 5 个，其余「+N」 | L1/L2/L3 显示，L0 不显示 | 渲染 |
| company 有值，role=onstage | 显示「台上嘉宾」 | 显示 | 同上 | 同上 | 渲染 |
| company 有值，role=host | 显示「主持人」 | 显示 | 同上 | 同上 | 不渲染 |
| company 为空 | 不显示 | 不显示 | 不显示 | 不显示 | 不渲染 |
| cert_level 未知（如 L9） | 同上 | 同上 | 同上 | 不显示 | 同上 |

联系方式：视图模型只按白名单取字段（`displayName`、`title`、`role`、`companyId`、`companyShortName`、`logoUrl`、`capabilityTags`、`certBadge*` 等），输入里即使带了 phone / wechat / email 也不会进入模板；测试里有一条反向对照片例：脏数据能被检测器命中，而视图模型仍然 0 命中。

## 六、路由与对接点

企业能力卡页路径只写在 `miniprogram/config/routes.ts`：

```
export const ROUTES = { companyCard: '/pages/company-card/index' } as const;
export function companyCardUrl(companyId: string): string   // 空 ID 返回空串，调用方不跳转
```

组件点击企业区时调用 `wx.navigateTo({ url: companyCardUrl(vm.companyId) })`，组件内不写死路径。

对接点（后续接入真实接口时只改这三处）：

| 依赖工单 | 当前实现 | 接入方式 |
| --- | --- | --- |
| S3-MINI 会员小程序 v1 | `mock/guests.ts` 里的 `singleCardCases`、`stripGuests` | 节目页把真实嘉宾数组按同一结构传入 `guest` 属性；字段名不变即可零改动 |
| S2-CRM 会员企业对象 | `mock/guests.ts` 的 `findCompanyById` 内存回查 | 换成 CRM 企业查询接口；`company` 的五个字段与本单入参一致 |
| 企业能力卡页 | `pages/company-card/index` 的落点页 | 换成 CRM 侧正式能力卡页，只需同步 `config/routes.ts` 的 `companyCard` 常量 |

## 七、mock 数据

`miniprogram/mock/guests.ts` 提供四张单卡与一组横排数据，全部虚构：

| 用例 | 嘉宾 | 企业 | 认证 | 验证点 |
| --- | --- | --- | --- | --- |
| case-01 | 林知远 | 海岚资本（4 个标签） | L2 | 完整信息：logo、简称、标签、徽章、引荐按钮 |
| case-02 | 周砚舟 | 无 | 无 | 非会员：只有显示名与头衔 |
| case-03 | 陈书泊 | 青桥供应链（3 个标签） | L0 | L0 不显示徽章 |
| case-04 | 许沐辰 | 北辰智库（7 个标签） | L3 | 标签折叠为 5 个 + 「+2」 |
| case-05 | 沈未央（host）/ 林知远 / 罗景行（onstage）/ 陈书泊 | 各自企业 | L1 / L2 / L1 / L0 | 多嘉宾横向滚动，主持人无引荐按钮 |

企业 logo 是 `scripts/make-logos.mjs` 生成的 96x96 PNG（品牌底色 + 两道白色斜条），可随时重跑覆盖。

## 八、截图（5 种情况）

本仓库交付的是微信原生组件，WXML/WXSS 不能直接被浏览器打开。截图取自 `docs/preview/` 的**等效 HTML 预览**：预览页使用同一份视图模型（`logic.ts`）与同一份 WXSS（rpx 按 1rpx = 0.5px 折算），结构与 `index.wxml` 一一对应；截图由 `scripts/capture.mjs` 用无头浏览器真实渲染，非手工拼图，也不是开发者工具导出。

| 文件 | 情况 | 画面状态 |
| --- | --- | --- |
| `docs/screenshots/case-01-full-profile.png` | 完整信息 | 卡片含姓名、头衔、蓝色「嘉宾」标签、企业 logo 与「海岚资本」、4 个能力标签、橙色 L2 徽章、右箭头、蓝色「引荐给会员」按钮 |
| `docs/screenshots/case-02-non-member.png` | 非会员 | 卡片只有「周砚舟 / 独立品牌顾问」两行，无角色标签、无企业区、无徽章、无按钮 |
| `docs/screenshots/case-03-cert-l0-hidden.png` | L0 未认证 | 企业区完整（青桥供应链、3 个标签、logo），但徽章位置为空 |
| `docs/screenshots/case-04-tags-overflow.png` | 标签超 5 个 | 第一行 3 个标签、第二行 2 个标签 + 灰色「+2」，右侧 L3 徽章 |
| `docs/screenshots/case-05-strip-horizontal.png` | 多嘉宾横排 | 左起第一张主持人卡片（橙色「主持人」标签、L1 徽章、无按钮），第二张卡片被右边缘裁切，表明为横向可滚动轨道 |

同值机器可读日志：`docs/checks/screenshots.log`（每张图的视口、像素尺寸、字节数、摘要）与 `docs/checks/ac-states.log`（每条验收点的期望值/实测值/证据文件）。

## 九、TDesign 说明

组件不引入 `@tdesign/miniprogram` 包，直接用 TDesign 小程序设计变量的同名 token（`--td-brand-color`、`--td-bg-color-container`、`--td-text-color-secondary` 等），并逐个提供等值兜底色，因此在不装组件库的工程里也不会塌。
需要在 TDesign 工程内替换成官方组件时的对应关系写在 `docs/design/tdesign-mapping.md`（`guest-card__tag` ↔ `t-tag`、`guest-card__cert` ↔ `t-tag theme=warning`、`guest-card__action` ↔ `t-button`）。

## 十、证据文件

| 文件 | 内容 | 生成命令 |
| --- | --- | --- |
| `docs/checks/test.log` | 整轮 44 条逐条结果 + 四个文件各自单跑的分文件计数 | `npm run test:log` |
| `docs/checks/preview.log` | 5 个预览页的文件与视口 | `npm run preview` |
| `docs/checks/screenshots.log` | 5 张截图的尺寸、字节数、摘要 | `npm run shots` |
| `docs/checks/ac-states.log` | 每条验收点的期望值/实测值/证据路径 | `npm run evidence` |
| `docs/checks/hygiene.log` | 7 条卫生规则命中数（当前 0 命中） | `npm run hygiene` |

## 十一、已知边界

- 本机未安装微信开发者工具，因此没有开发者工具截图与真机预览；组件在开发者工具中的编译与渲染未在本仓库内验证，页面与组件结构按原生小程序规范编写，示例页与落点页均已注册在 `app.json`。
- 仓库零 npm 依赖，故未执行 `tsc` 类型检查；类型约束由测试用例与源码结构检查覆盖。
- 认证等级的枚举以会员数据模块为准，本单只实现 L0-L3 四档与未知等级降级（不显示徽章）。
- 多嘉宾横排由 `podcast-guest-strip` 容器负责，容器不转发 `action` slot；需要逐卡引荐按钮时，页面直接用 `scroll-view` 包 `podcast-guest-card` 并逐卡注入 slot（单卡 slot 行为一致）。