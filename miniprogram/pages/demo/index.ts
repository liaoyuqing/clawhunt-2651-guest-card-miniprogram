/**
 * 组件示例页：默认按顺序铺开全部单卡与横排数据，供人工过目。
 * 截图入口：pages/demo/index?case=case-03（case-01..case-05，非法值回退到总览）。
 * 单卡模式仍走同一 Page、同一 WXML、同一组件；只是传入的 cards 只保留一个案例。
 * 引荐按钮通过 action slot 注入，页面负责按钮自己的点击行为。
 */
import { singleCardCases, stripGuests } from '../../mock/guests';

function readCaseId(query: Record<string, string | undefined> | undefined): string {
  const raw = query && typeof query.case === 'string' ? query.case : '';
  try {
    return decodeURIComponent(raw).trim();
  } catch (error) {
    return raw.trim();
  }
}

Page({
  data: {
    cards: singleCardCases,
    stripGuests,
    showStrip: true,
    focusId: '',
  },

  onLoad(query: Record<string, string | undefined>) {
    const caseId = readCaseId(query);
    const selected = singleCardCases.find((item) => item.id === caseId);
    if (selected) {
      this.setData({ cards: [selected], stripGuests: [], showStrip: false, focusId: selected.id });
    }
  },

  onRefer(event: { currentTarget: { dataset: { name?: string } } }) {
    const name = (event.currentTarget.dataset.name || '').trim();
    wx.showToast({
      title: name ? '已发起引荐：' + name : '已发起引荐',
      icon: 'none',
    });
  },
});
