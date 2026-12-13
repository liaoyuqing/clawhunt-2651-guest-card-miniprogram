# TDesign 映射与替换点

组件按微信原生写法实现，样式直接使用 TDesign 小程序设计变量，因此两种用法都成立：

1. **零依赖用法（本仓库默认）**：不安装 `@tdesign/miniprogram`，token 未定义时走 WXSS 里的等值兜底色。
2. **TDesign 工程用法**：宿主工程已安装并构建 npm 后，按下面表格把对应节点换成官方组件，样式变量自动继承宿主主题。

## 组件映射

| 本组件节点 | TDesign 组件 | 说明 |
| --- | --- | --- |
| `components/podcast-guest-card` 容器 | `t-cell`（可选） | 卡片本身是自定义布局，保持自绘更稳；放进 `t-cell-group` 时去掉自身圆角与阴影即可 |
| `.guest-card__tag` 能力标签 | `t-tag` | 建议 `size="small" variant="light" theme="primary"` |
| `.guest-card__tag--more` 的「+N」 | `t-tag` | 建议 `size="small" variant="light" theme="default"` |
| `.guest-card__cert` 认证徽章 | `t-tag` | 建议 `size="small" variant="outline" theme="warning"` |
| `.guest-card__role` 角色标签 | `t-tag` | guest/host/onstage 分别用 primary / warning / success |
| `.guest-card__action` 内的引荐按钮 | `t-button` | slot 由页面注入，按钮类型由页面决定（建议 `theme="primary" size="medium" block`） |
| `.guest-card__chevron` | `t-icon` | `name="chevron-right" size="32rpx"` |

## 设计变量

| 变量 | 用途 | 兜底色 |
| --- | --- | --- |
| `--td-brand-color` | 角色标签文字、标签文字、logo 兜底底色 | `#0052d9` |
| `--td-brand-color-light` | 角色标签与能力标签底色 | `#ecf2fe` |
| `--td-bg-color-container` | 卡片底色 | `#ffffff` |
| `--td-bg-color-container-hover` | 企业区底色 | `#f7f8fa` |
| `--td-bg-color-container-active` | 企业区按下态、「+N」底色 | `#eef0f4` / `#e7e9ee` |
| `--td-text-color-primary` | 姓名、企业简称 | `rgba(0, 0, 0, 0.9)` |
| `--td-text-color-secondary` | 头衔、「+N」文字 | `rgba(0, 0, 0, 0.6)` |
| `--td-warning-color` / `--td-warning-color-light` | 主持人标签、认证徽章 | `#e37318` / `#fff1e9` |
| `--td-success-color` / `--td-success-color-light` | 台上嘉宾标签 | `#2ba471` / `#e8f8f2` |

## 替换注意事项

- 官方组件自带内外边距，替换后需把 `.guest-card__tag` 的 `margin` 迁到外层容器，避免双份间距。
- 认证徽章的本单语义是「等级短标 + 无障碍全称」，替换成 `t-tag` 时把 `aria-label` 一并保留。
- 替换不改视图模型：`logic.ts` 输出的 `capabilityTags`、`capabilityOverflowLabel`、`certBadgeText` 字段名保持不变，模板层替换即可。
