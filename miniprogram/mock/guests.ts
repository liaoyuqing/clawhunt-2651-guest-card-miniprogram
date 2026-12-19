/**
 * 虚构演示数据。企业、人名、能力标签均为编造，与任何真实企业或个人无关。
 * 六组示例各取一份：L2 完整信息 / 非会员 / L0 未认证 / L3 标签超出 5 个 / L1 认证会员 / 多嘉宾横向滚动。
 */
import type { GuestInput } from '../components/podcast-guest-card/logic';

export interface MockGuest extends GuestInput {
  /** 仅用于示例页的段落说明 */
  case_note?: string;
}

export const mockGuests: Record<string, MockGuest> = {
  fullProfile: {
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
  },
  nonMember: {
    display_name: '周砚舟',
    title: '独立品牌顾问',
    role: 'guest',
    company: null,
  },
  unverified: {
    display_name: '陈书泊',
    title: '青桥供应链 总经理',
    role: 'guest',
    company: {
      company_id: 'c-8802',
      short_name: '青桥供应链',
      logo: '/assets/logos/qingqiao.png',
      capability_tags: ['仓配一体', '冷链运输', '跨境清关'],
      cert_level: 'L0',
    },
  },
  richCapability: {
    display_name: '许沐辰',
    title: '北辰智库 研究总监',
    role: 'guest',
    company: {
      company_id: 'c-8803',
      short_name: '北辰智库',
      logo: '/assets/logos/beizhi.png',
      capability_tags: ['产业研究', '政策解读', '园区规划', '招商引资', '企业培训', '数据洞察', '品牌策略'],
      cert_level: 'L3',
    },
  },
  l1Member: {
    display_name: '顾明溪',
    title: '澄川科技 增长负责人',
    role: 'guest',
    company: {
      company_id: 'c-8805',
      short_name: '澄川科技',
      logo: '/assets/logos/chengchuan.png',
      capability_tags: ['数据增长', '出海营销', '用户运营'],
      cert_level: 'L1',
    },
  },
  hostGuest: {
    display_name: '沈未央',
    title: '栏目主理人',
    role: 'host',
    company: {
      company_id: 'c-8804',
      short_name: '海岚资本',
      logo: '/assets/logos/hailan.png',
      capability_tags: ['内容策划', '主播'],
      cert_level: 'L1',
    },
  },
  onstageGuest: {
    display_name: '罗景行',
    title: '青桥供应链 创始人',
    role: 'onstage',
    company: {
      company_id: 'c-8802',
      short_name: '青桥供应链',
      logo: '/assets/logos/qingqiao.png',
      capability_tags: ['仓配一体', '冷链运输'],
      cert_level: 'L1',
    },
  },
};

/** 案例 1-5 的单卡数据（顺序即示例页总览顺序） */
export const singleCardCases: Array<{ id: string; label: string; guest: MockGuest }> = [
  { id: 'case-01', label: '完整信息：企业 logo、简称、能力标签、L2 徽章', guest: mockGuests.fullProfile },
  { id: 'case-02', label: '非会员嘉宾：company 为空，只显示显示名与头衔', guest: mockGuests.nonMember },
  { id: 'case-03', label: 'L0 未认证：有企业信息但不显示徽章', guest: mockGuests.unverified },
  { id: 'case-04', label: '标签超出 5 个：显示 5 个 + 「+2」', guest: mockGuests.richCapability },
  { id: 'case-05', label: 'L1 认证会员：企业 logo、简称、能力标签、L1 徽章', guest: mockGuests.l1Member },
];

/** 案例 6：多位嘉宾横向滚动（含主持人，验证 slot 不渲染） */
export const stripGuests: MockGuest[] = [
  mockGuests.hostGuest,
  mockGuests.fullProfile,
  mockGuests.onstageGuest,
  mockGuests.unverified,
];

/** 能力卡页按 company_id 回查企业（示例工程用内存表代替 CRM 接口） */
export function findCompanyById(companyId: string): MockGuest['company'] | null {
  const all = Object.values(mockGuests);
  for (const guest of all) {
    const company = guest.company;
    if (company && company.company_id === companyId) {
      return company;
    }
  }
  return null;
}
