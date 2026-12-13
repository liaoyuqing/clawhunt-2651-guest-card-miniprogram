/**
 * 企业能力卡页（跳转落点）。
 * 本单只要求「点击企业区域跳到这里」，完整能力卡内容由 CRM 侧工单提供，
 * 示例页用 mock 内存表按 company_id 回查，README 已写明替换点。
 */
import { readCompanyId } from '../../config/routes';
import { findCompanyById } from '../../mock/guests';

Page({
  data: {
    companyId: '',
    shortName: '',
    logo: '',
    certLabel: '',
    tags: [] as string[],
    notFound: false,
  },

  onLoad(query: Record<string, string | undefined>) {
    const companyId = readCompanyId(query);
    const company = companyId ? findCompanyById(companyId) : null;
    if (!company) {
      this.setData({ companyId, notFound: true });
      return;
    }
    this.setData({
      companyId,
      shortName: company.short_name || '',
      logo: company.logo || '',
      certLabel: company.cert_level || '',
      tags: Array.isArray(company.capability_tags) ? company.capability_tags : [],
    });
  },
});
