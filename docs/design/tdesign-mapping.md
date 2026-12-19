# TDesign 小程序组件使用与映射

本仓库已实际接入 `tdesign-miniprogram@1.18.1`（`package.json` 声明，`package-lock.json` 锁定）；不依赖宿主预装，也不需要运行时 CDN。
`miniprogram/miniprogram_npm/tdesign-miniprogram/` 是微信开发者工具 2.02.0 执行「构建 npm」后的官方包产物，随仓库提交，克隆后直接导入即可编译。

## 构建与声明

- 依赖：`package.json > dependencies > tdesign-miniprogram: 1.18.1`；锁文件 `lockfileVersion: 3`。
- 重新构建（可选）：仓库根 `npm ci` → 微信开发者工具「工具 → 构建 npm」；本次用官方 CLI 复验：`wechatide -c <client> build_npm --project <repo>` 返回 `ok=true, cost=9979, warnings=[]`。
- `project.config.json`：`setting.packNpmManually=true`，`packNpmRelationList` 将仓库根 `package.json` 的 npm 包输出到 `./miniprogram/`，因此产物位于 `miniprogram/miniprogram_npm/tdesign-miniprogram/`。
- `miniprogram/components/podcast-guest-card/index.json`：`component=true`；`usingComponents` 中 `t-tag → tdesign-miniprogram/tag/tag`、`t-image → tdesign-miniprogram/image/image`。

## 实际使用映射

| 组件模板节点 | 使用的 TDesign 组件 | 实际属性 / 外部类 | 说明 |
| --- | --- | --- | --- |
| 企业 logo（有 `vm.logoUrl`） | `t-image` | `src=vm.logoUrl`、`width=88rpx`、`height=88rpx`、`mode=aspectFill`、`shape=round`、`t-class=guest-card__logo-img` | 根节点由 TDesign 渲染；t-class 只补固定尺寸/裁切；无 logo 地址仍走原生简称文字兜底 |
| 能力标签（最多 5 个） | `t-tag` | `wx:for=vm.capabilityTags`、`size=small`、`theme=primary`、`variant=light`、`t-class=guest-card__tag` | 主题色、圆角、字号、内边距由 t-tag 自带；t-class 只留间距 |
| 折叠计数「+2」 | `t-tag` | `wx:if=vm.capabilityOverflowLabel`、`size=small`、`theme=default`、`variant=light`、`t-class=guest-card__tag guest-card__tag--more` | 仅超过 5 个标签时渲染 |
| 认证等级 L1/L2/L3 | `t-tag` | 外层 `<view aria-label=vm.certBadgeLabel>` 内 `size=small`、`theme=warning`、`variant=outline`、`t-class=guest-card__cert` | L0 / 未知等级 / 非会员不渲染外层；无障碍全称保留在外层 |
| 角色标签「嘉宾/主持人/台上嘉宾」 | 保留原生 `text.guest-card__role` | 不是本次点名的替换元素 | 仍使用 TDesign 同名设计变量与等值兜底 |
| 右侧箭头「›」 | 保留原生 `text.guest-card__chevron` | 不改语义 | 仍使用 TDesign 同名设计变量与等值兜底 |
| 引荐按钮 | 页面注入 `<slot name="action">` 内的 `view.demo__refer` | 本组件不渲染按钮实现 | 页面可自行改用 `t-button`；组件只保持 slot 开关语义 |

## 保留的 TDesign 设计变量

卡片容器、身份区、原生角色标签、原生箭头及文字 logo 兜底仍读 TDesign 设计 token，并附等值兜底色；即便宿主没有全局注入变量，也不会失效。

| 变量 | 用途 | 兜底色 |
| --- | --- | --- |
| `--td-brand-color` | 原生角色标签文字、文字 logo 兜底底色 | `#0052d9` |
| `--td-brand-color-light` | 原生角色标签底色 | `#ecf2fe` |
| `--td-bg-color-container` | 卡片底色 | `#ffffff` |
| `--td-bg-color-container-hover` | 企业区底色 | `#f7f8fa` |
| `--td-bg-color-container-active` | 企业区按下态 | `#eef0f4` |
| `--td-text-color-primary` | 姓名、企业简称 | `rgba(0, 0, 0, 0.9)` |
| `--td-text-color-secondary` | 头衔 | `rgba(0, 0, 0, 0.6)` |
| `--td-warning-color` / `--td-warning-color-light` | 主持人标签 | `#e37318` / `#fff1e9` |
| `--td-success-color` / `--td-success-color-light` | 台上嘉宾标签 | `#2ba471` / `#e8f8f2` |

## 行为与复核要点

- 属性、事件、slot、`logic.ts` 视图模型与路由常量都不变；`logic.ts` 输出的 `capabilityTags`、`capabilityOverflowLabel`、`certBadgeText`、`certBadgeLabel` 名称不变，模板只负责把数据接到 TDesign props。
- 认证徽章用 `t-tag` 的 warning/outline 主题；L1/L2/L3 均用同一套主题并通过 `t-class=guest-card__cert` 加粗。L0、未知等级与非会员不创建 `t-tag` 实例。
- `t-class` 是 TDesign 的 externalClasses：运行时子组件 data 显示 class 包含 `t-tag--primary/light/small` 或 `t-tag--warning/outline/small`；真实截图的间距、配色与轮廓可复核。
- 五态运行时探针 `docs/checks/runtime-five-states.json` 中，全部 19 个 tag 与 4 个 image 实例的 `is` 均为 `miniprogram_npm/tdesign-miniprogram/...`，不匹配数 0；页面真实编译与运行环境见 `docs/checks/devtools-run.log`。
- 若宿主高版本化 TDesign，先更新依赖与锁文件，再重建 npm 并复核模板 props；本项目已锁定并实测的版本是 1.18.1，不声称其他版本兼容。
