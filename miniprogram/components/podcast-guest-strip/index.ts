/**
 * components/podcast-guest-strip —— 多位嘉宾横向滚动容器。
 *
 * 节目页有多位嘉宾时，把 guest 数组交给本组件，内部用 scroll-view(scroll-x) 横向排列。
 * 单卡宽度固定，卡片内容由 podcast-guest-card 负责。
 */
Component({
  options: {
    styleIsolation: 'apply-shared',
  },
  properties: {
    /** 嘉宾原始数据数组（与单卡 guest 同一结构） */
    guests: {
      type: Array,
      value: [],
    },
  },
});
