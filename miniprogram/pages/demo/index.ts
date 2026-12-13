/**
 * 组件示例页：把 mock 里五种情况按顺序铺开，供人工过目与截图。
 * 引荐按钮通过 action slot 注入，页面负责按钮自己的点击行为。
 */
import { singleCardCases, stripGuests } from '../../mock/guests';

Page({
  data: {
    cards: singleCardCases,
    stripGuests,
  },

  onRefer(event: { currentTarget: { dataset: { name?: string } } }) {
    const name = (event.currentTarget.dataset.name || '').trim();
    wx.showToast({
      title: name ? '已发起引荐：' + name : '已发起引荐',
      icon: 'none',
    });
  },
});
