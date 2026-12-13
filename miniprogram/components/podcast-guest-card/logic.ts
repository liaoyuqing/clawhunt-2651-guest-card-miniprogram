/**
 * 嘉宾卡视图模型（纯函数，无 wx / 无 DOM / 无网络）。
 *
 * 组件、示例页、证据脚本与单元测试共用同一份逻辑，避免「界面写一套、测试测另一套」。
 * 联系方式红线也在这一层落地：只按白名单读取字段，输入里多余的 phone / wechat / email
 * 等键不会进入视图模型，组件无从渲染。
 */

export type GuestRole = 'guest' | 'host' | 'onstage';
export type CertLevel = 'L0' | 'L1' | 'L2' | 'L3';

/** 能力标签最多展示的个数，第 6 个起折叠为「+N」。 */
export const MAX_CAPABILITY_TAGS = 5;

export interface GuestCompany {
  company_id?: string;
  short_name?: string;
  logo?: string;
  capability_tags?: string[];
  cert_level?: string;
}

export interface GuestInput {
  display_name?: string;
  title?: string;
  role?: string;
  company?: GuestCompany | null;
}

export interface CertMeta {
  level: CertLevel;
  /** 完整说明，用于无障碍标签与图例 */
  label: string;
  /** 徽章上显示的短文本，L0 为空 */
  badgeText: string;
  showBadge: boolean;
}

export const CERT_LEVELS: Record<CertLevel, CertMeta> = {
  L0: { level: 'L0', label: '未认证', badgeText: '', showBadge: false },
  L1: { level: 'L1', label: 'L1 认证会员', badgeText: 'L1', showBadge: true },
  L2: { level: 'L2', label: 'L2 认证会员', badgeText: 'L2', showBadge: true },
  L3: { level: 'L3', label: 'L3 认证会员', badgeText: 'L3', showBadge: true },
};

export const ROLE_LABELS: Record<GuestRole, string> = {
  guest: '嘉宾',
  host: '主持人',
  onstage: '台上嘉宾',
};

export interface GuestViewModel {
  displayName: string;
  title: string;
  role: GuestRole;
  roleLabel: string;
  showRoleTag: boolean;
  isHost: boolean;
  hasCompany: boolean;
  companyId: string;
  companyShortName: string;
  logoUrl: string;
  logoInitials: string;
  showLogoImage: boolean;
  capabilityTags: string[];
  capabilityOverflowLabel: string;
  hasCapabilityTags: boolean;
  showCertBadge: boolean;
  certBadgeText: string;
  certBadgeLabel: string;
  canNavigate: boolean;
  showActionSlot: boolean;
}

/** 只接受字符串并按需 trim，其他类型一律视为空，避免脏数据穿透到模板。 */
function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function normalizeRole(raw: unknown): GuestRole {
  const value = asText(raw).toLowerCase();
  if (value === 'host' || value === 'onstage') {
    return value;
  }
  return 'guest';
}

/** 等级枚举以会员数据模块为准，这里只做大小写与 L 前缀的归一；未知等级返回 null。 */
export function normalizeCertLevel(raw: unknown): CertLevel | null {
  const value = asText(raw).toUpperCase();
  if (!value) {
    return null;
  }
  const candidate = value.charAt(0) === 'L' ? value : 'L' + value;
  if (candidate === 'L0' || candidate === 'L1' || candidate === 'L2' || candidate === 'L3') {
    return candidate;
  }
  return null;
}

/** 去空白、去重（保序），非字符串项丢弃。 */
export function normalizeCapabilityTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const item of raw) {
    const tag = asText(item);
    if (!tag || seen.has(tag)) {
      continue;
    }
    seen.add(tag);
    tags.push(tag);
  }
  return tags;
}

export interface FoldedTags {
  visible: string[];
  hiddenCount: number;
  overflowLabel: string;
}

export function foldCapabilityTags(all: string[], limit: number = MAX_CAPABILITY_TAGS): FoldedTags {
  const safeLimit = limit > 0 ? limit : MAX_CAPABILITY_TAGS;
  const visible = all.slice(0, safeLimit);
  const hiddenCount = all.length - visible.length;
  return {
    visible,
    hiddenCount,
    overflowLabel: hiddenCount > 0 ? '+' + hiddenCount : '',
  };
}

/** 企业 logo 缺失时用简称首字生成文字方块，避免卡片塌陷。 */
export function buildLogoInitials(shortName: string): string {
  const compact = (shortName || '').replace(/\s+/g, '');
  return compact.slice(0, 2);
}

/** 企业对象是否真的带信息（空对象、null、非对象都视为非会员）。 */
function isCompanyPresent(company: unknown): company is GuestCompany {
  if (!company || typeof company !== 'object' || Array.isArray(company)) {
    return false;
  }
  const value = company as GuestCompany;
  return Boolean(
    asText(value.company_id) ||
      asText(value.short_name) ||
      asText(value.logo) ||
      asText(value.cert_level) ||
      normalizeCapabilityTags(value.capability_tags).length > 0
  );
}

/**
 * 主入口：把接口（或 mock）原始 guest 转成模板可直接绑定的视图模型。
 * 所有「显示 / 折叠 / 徽章 / slot」的判定都集中在这里，模板只做取值。
 */
export function buildGuestViewModel(input: GuestInput | null | undefined): GuestViewModel {
  const guest = input && typeof input === 'object' ? input : {};
  const displayName = asText(guest.display_name);
  const title = asText(guest.title);
  const role = normalizeRole(guest.role);
  const hasCompany = isCompanyPresent(guest.company);
  const company = hasCompany ? (guest.company as GuestCompany) : null;

  const companyId = company ? asText(company.company_id) : '';
  const companyShortName = company ? asText(company.short_name) : '';
  const logoUrl = company ? asText(company.logo) : '';
  const certLevel = company ? normalizeCertLevel(company.cert_level) : null;
  const cert = certLevel ? CERT_LEVELS[certLevel] : null;
  const folded = foldCapabilityTags(normalizeCapabilityTags(company ? company.capability_tags : []));

  return {
    displayName,
    title,
    role,
    roleLabel: ROLE_LABELS[role],
    showRoleTag: hasCompany,
    isHost: role === 'host',
    hasCompany,
    companyId,
    companyShortName,
    logoUrl,
    logoInitials: buildLogoInitials(companyShortName),
    showLogoImage: Boolean(logoUrl),
    capabilityTags: folded.visible,
    capabilityOverflowLabel: folded.overflowLabel,
    hasCapabilityTags: folded.visible.length > 0,
    showCertBadge: Boolean(cert && cert.showBadge),
    certBadgeText: cert && cert.showBadge ? cert.badgeText : '',
    certBadgeLabel: cert && cert.showBadge ? '认证等级 ' + cert.label : '',
    canNavigate: hasCompany && companyId !== '',
    showActionSlot: hasCompany && role !== 'host',
  };
}

/** 多位嘉宾：保持入参顺序逐个转换，用于横向滚动列表。 */
export function buildGuestViewModels(list: Array<GuestInput | null | undefined>): GuestViewModel[] {
  if (!Array.isArray(list)) {
    return [];
  }
  return list.map((item) => buildGuestViewModel(item));
}

/** 联系方式字段的已知别名。组件不读取它们；引擎只用于反向对照与静态扫描。 */
export const CONTACT_FIELD_NAMES = [
  'phone',
  'mobile',
  'tel',
  'telephone',
  'email',
  'wechat',
  'weixin',
  'contact',
  'contact_phone',
  'contact_email',
  'whatsapp',
] as const;

/** 在给定对象里找出联系方式字段，返回命中键名（用于反向对照证据）。 */
export function findContactFields(input: unknown): string[] {
  if (!input || typeof input !== 'object') {
    return [];
  }
  const hits: string[] = [];
  const walk = (node: unknown, path: string) => {
    if (!node || typeof node !== 'object') {
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, path + '[' + index + ']'));
      return;
    }
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      const keyPath = path ? path + '.' + key : key;
      if ((CONTACT_FIELD_NAMES as readonly string[]).includes(key.toLowerCase())) {
        hits.push(keyPath);
      }
      walk(value, keyPath);
    }
  };
  walk(input, '');
  return hits;
}

/** 视图模型对象上出现联系方式字段即为缺陷，供测试与证据脚本断言。 */
export function findContactFieldsInViewModel(vm: GuestViewModel): string[] {
  return findContactFields(vm);
}
