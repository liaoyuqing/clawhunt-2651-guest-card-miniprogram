/**
 * components/podcast-guest-card —— 节目页嘉宾卡。
 *
 * 只做三件事：把 guest 归一成视图模型、把企业区点击交给路由表、把 action slot 按角色开关。
 * 任何联系方式都不在此渲染，视图模型里也不存在对应字段（见 logic.ts 的字段白名单）。
 */
import { companyCardUrl } from '../../config/routes';
import { buildGuestViewModel } from './logic';

Component({
  options: {
    multipleSlots: true,
    styleIsolation: 'apply-shared',
  },

  properties: {
    /** 单条嘉宾数据：display_name / title / role / company（可空） */
    guest: {
      type: Object,
      value: {},
    },
  },

  data: {
    vm: buildGuestViewModel({}),
  },

  observers: {
    guest(next: Record<string, unknown>) {
      this.setData({ vm: buildGuestViewModel(next as never) });
    },
  },

  methods: {
    /** 点击企业区域：仅会员嘉宾且有企业 ID 时跳企业能力卡页。 */
    onCompanyTap() {
      const vm = this.data.vm;
      if (!vm.canNavigate) {
        return;
      }
      const url = companyCardUrl(vm.companyId);
      if (!url) {
        return;
      }
      wx.navigateTo({ url });
    },
  },
});
