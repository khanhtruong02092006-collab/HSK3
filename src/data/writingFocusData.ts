import { WritingGroupMeta, WritingItem } from '../types/writing';
import { CONFUSABLE_PAIRS } from './confusablePairs';
import { WRITING_GROUP_1_2 } from './writingGroup1_2';
import { WRITING_GROUP_3_4 } from './writingGroup3_4';
import { WRITING_GROUP_5_6 } from './writingGroup5_6';

export { CONFUSABLE_PAIRS };

export const WRITING_GROUPS: WritingGroupMeta[] = [
  {
    id: 1,
    title: 'Chữ dễ nhầm đồng âm / gần âm',
    shortTitle: '1. Chữ dễ nhầm',
    description: '的/地/得, 他/她/它, 在/再, 做/坐, 带/戴, 向/像, 近/进, 已/己',
  },
  {
    id: 2,
    title: 'Nhóm Lượng từ trọng tâm',
    shortTitle: '2. Lượng từ',
    description: '双, 张, 条, 位, 层, 段, 遍, 次, 种, 份',
  },
  {
    id: 3,
    title: 'Nhóm Động từ đơn hay thi',
    shortTitle: '3. Động từ đơn',
    description: '换, 借, 还, 关, 开, 骑, 放, 拿, 找, 试, 爬, 洗, 写, 画',
  },
  {
    id: 4,
    title: 'Nhóm Tính từ đơn hay thi',
    shortTitle: '4. Tính từ đơn',
    description: '累, 饿, 渴, 冷, 热, 贵, 新, 旧, 胖, 瘦, 矮, 高, 甜, 远, 近, 难, 快, 慢',
  },
  {
    id: 5,
    title: 'Nhóm Phó từ & Giới từ',
    shortTitle: '5. Phó từ & Giới từ',
    description: '就, 才, 还, 又, 再, 先, 常, 极, 被, 把, 比, 离, 对',
  },
  {
    id: 6,
    title: 'Từ 2 chữ hay gặp phần Viết',
    shortTitle: '6. Từ 2 chữ',
    description: '认真, 舒服, 清楚, 安静, 干净, 热情, 方便, 习惯, 解决, 担心, 打算, 决定, 参加, 提高, 影响',
  },
];

export const WRITING_ITEMS: WritingItem[] = [
  ...WRITING_GROUP_1_2,
  ...WRITING_GROUP_3_4,
  ...WRITING_GROUP_5_6,
];

export const WRITING_BY_ID: Record<string, WritingItem> = Object.fromEntries(
  WRITING_ITEMS.map((item) => [item.id, item])
);
