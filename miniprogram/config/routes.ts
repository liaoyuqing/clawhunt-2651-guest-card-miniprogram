/**
 * 路由常量表。
 * 本单范围内的企业能力卡页路径只在此处定义，组件与页面均从这里取，避免路径散落。
 */
export const ROUTES = {
  /** 企业能力卡页（本单点击企业区域后的跳转目标） */
  companyCard: '/pages/company-card/index',
  /** 节目页示例页 */
  demo: '/pages/demo/index',
} as const;

export type RouteName = keyof typeof ROUTES;

/**
 * 企业能力卡页 URL。company_id 为空时返回空串，调用方据此不跳转。
 * 使用 encodeURIComponent 处理 ID，避免查询参数被截断。
 */
export function companyCardUrl(companyId: string): string {
  const id = (companyId || '').trim();
  if (!id) {
    return '';
  }
  return ROUTES.companyCard + '?company_id=' + encodeURIComponent(id);
}

/** 从页面 onLoad 的 query 中读取 company_id 并做安全化处理。 */
export function readCompanyId(query: Record<string, string | undefined> | undefined): string {
  const raw = query && typeof query.company_id === 'string' ? query.company_id : '';
  return decodeURIComponent(raw).trim();
}