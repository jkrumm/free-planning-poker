import type { GuideWords } from './strings.guide.en.ts'

export const guideZh: GuideWords = {
  topic: '结账：用已保存的银行卡支付',
  team: ['Mara', 'Friederike', 'Aiko', 'Jonas', 'Pål', 'Luis', 'Zoë'],
  round: {
    label: '这一轮每一步的牌桌',
    quotes: [
      { name: 'Friederike', card: '3', text: '卡号由支付服务商保管。我们只加一个按钮。' },
      { name: 'Pål', card: '13', text: '卡号我们自己保存，要加密，还要审计。' },
    ],
  },
  hidden: {
    legend: '这一轮怎么开始',
    hidden: '没人先报数字',
    said: 'Mara 说了 5',
    hiddenResult: '从 3 到 13。两个人要解释一下。',
    saidResult: '从 5 到 8。看起来大家都同意了。',
    note: '示例，投票是虚构的。',
  },
  wheel: {
    label: '转盘停在两个不同数字时的回答中位数',
    stopped: '转盘',
    answer: '中位数',
    note: '两组人，转盘上两个数字',
    source: 'Tversky 和 Kahneman，1974。',
    groups: [
      { number: 10, answer: 25 },
      { number: 65, answer: 45 },
    ],
  },
  agreement: {
    label: '全员选同一张牌的轮次占比，按投票人数',
    voters: '{from}–{to}',
  },
  cards: {
    label: '每张斐波那契牌被选中的频率',
    note: '每张牌被选中的频率，共 {votes} 票',
  },
  period: '来自我们自己的房间，{period}。',
  periodSpan: '{from}至{to}',
  dates: {
    label: '按近期最慢和最快的速度，每个冲刺后剩余的点数',
    left: '剩 {points} 点',
    fast: '每冲刺 {points} 点',
    slow: '每冲刺 {points} 点',
    sprint: '冲刺 {number}',
    range: '在冲刺 {from} 或 {to} 完成',
    note: '示例。',
    points: 84,
    slowest: 18,
    fastest: 24,
  },
  sheet: {
    title: '计划扑克，第一场',
    box: '☐',
    copy: '复制清单',
    copied: '已复制',
  },
  start: {
    title: '你的房间',
    text: '开一个房间，把链接贴进同一份邀请里。',
  },
  questions: '常见问题',
}
