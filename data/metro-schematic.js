import { EXTERNAL_TRANSFERS } from './external-transfers.js';

// JR東日本「東京近郊路線図」スタイル：12600×7400 に凝縮し、100%全体表示でも太線・黒カプセル・路線バッジがクッキリ読める高密度設計
export const sheet = { width: 12600, height: 7400 };
const P = 42; // 30px太線の複々線並走間隔（間にシャープな白セパレータ）

const ROUTE_SPECS = [
  { id: 'tokai', maxIdx: 93 }, // 谷鉄東京〜谷鉄熱海 (94駅)
  { id: 'tohoku', maxIdx: 44 }, // 谷鉄上野〜谷鉄黒磯 (45駅)
  { id: 'takasaki' }, // 谷鉄大宮〜谷鉄高崎 (32駅)
  { id: 'gatama', maxIdx: 14 }, // 草津温泉〜谷鉄高崎〜谷鉄軽井沢 (15駅)
  { id: 'matsusato' }, // 谷鉄上野〜谷鉄水戸〜城里中央 (88駅)
  { id: 'moriya' }, // 谷鉄我孫子〜谷鉄守谷 (6駅)
  { id: 'yoto' }, // 谷鉄東京〜谷鉄千葉〜富里市 (39駅)
  { id: 'tako-branch' }, // 立沢〜多古町 (12駅)
  { id: 'okumusashi', colorOverride: '#e69f00' }, // 谷鉄横浜〜国分寺〜熊谷〜谷鉄秩父 (95駅)
  { id: 'musashi-branch', colorOverride: '#c87d00' }, // 武蔵村山〜新玉川上水 (4駅)
  { id: 'musashi' }, // 武蔵村山〜谷鉄拝島 (6駅)
  { id: 'hachioji' }, // 谷鉄八王子〜谷鉄立川〜谷鉄清瀬 (28駅)
  { id: 'hinotama' }, // 谷鉄八王子〜谷鉄五日市〜神宮寺 (16駅)
  { id: 'sagami-tanzawa' }, // 橋本〜谷鉄厚木〜小田原 (36駅)
  { id: 'tama' }, // 新百合ヶ丘〜菅仙谷〜谷鉄府中〜谷鉄国分寺 (17駅)
  { id: 'yamanote-west' }, // 谷鉄渋谷〜谷鉄中野〜武蔵境〜谷鉄府中 (25駅)
  { id: 'musashi-loop' }, // 武蔵環状線 (40駅)
  { id: 'yanaka-line' }, // 谷中線 (14駅)
  { id: 'tono' }, // 東野線 (4駅)
  { id: 'asano', isTram: true }, // 浅野線 (25駅・路面電車)
  { id: 'rinkai' }, // 臨海線 (6駅)
  { id: 'bay-monorail' }, // 湾岸モノレール (8駅)
  { id: 'gotanda' }, // 五反田線 (4駅)
  { id: 'oimachi' }, // 大井町線 (10駅)
  { id: 'hamasaki' }, // 濱崎線 (10駅)
  { id: 'zushi-hayama' }, // 逗子・葉山線 (7駅)
];

const OFFICIAL_ROUTE_CODES = {
  tokai: 'YH',
  tohoku: 'TH',
  takasaki: 'TK',
  gatama: 'GT',
  matsusato: 'MS',
  moriya: 'MR',
  yoto: 'YT',
  'tako-branch': 'TO',
  okumusashi: 'OM',
  'musashi-branch': 'OM',
  musashi: 'MS',
  hachioji: 'HO',
  hinotama: 'HT',
  'sagami-tanzawa': 'SZ',
  tama: 'TM',
  'yamanote-west': 'YS',
  'musashi-loop': 'ML',
  'yanaka-line': 'YY',
  tono: 'TN',
  asano: 'AS',
  rinkai: 'RK',
  'bay-monorail': 'KM',
  gotanda: 'G',
  oimachi: 'OM',
  hamasaki: 'OM',
  'zushi-hayama': 'ZH',
};

const DISPLAY_NAME_OVERRIDES = {
  'okumusashi:31': '谷鉄国分寺',
  'tama:16': '谷鉄国分寺',
  'asano:23': '東京北口',
  'matsusato:23': '新つくし野',
  'matsusato:26': '新布施',
  'hinotama:2': '台町',
};

// 高密度0°/45°/90°グリッド基準ハブ座標 (playable y: 340..6920, x: 320..12280)
const hubs = {
  // 都心縦軸 (x = 6950)
  '谷鉄上野': [6950, 2560],
  '秋葉原': [6950, 3260],
  '谷鉄東京': [6950, 3980],
  '汐留': [6950, 4340],
  '新浜松町': [6950, 4660],
  '谷鉄品川': [6520, 5090],
  '大井町': [6520, 5780],
  // 渋谷・多摩・西東京
  '谷鉄渋谷': [5420, 4280],
  '谷鉄調布': [4280, 4280],
  '谷鉄府中': [3220, 4040],
  '谷鉄国分寺': [3220, 3480],
  '菅仙谷': [3560, 4820],
  '仲町': [3220, 3080],
  '谷鉄小平': [3220, 2800],
  '奈良橋': [2560, 2800],
  '武蔵村山': [2060, 2800],
  '谷鉄八王子': [1480, 3620],
  // 神奈川・東海・湘南・熱海
  '谷鉄川崎': [5720, 6240],
  '谷鉄横浜': [4500, 6060],
  '新大船': [3620, 6520],
  '酒匂': [1480, 6520],
  '小田原': [1020, 6520],
  // 北部（埼玉・群馬・栃木）
  '新戸田': [6220, 1780],
  '谷鉄大宮': [5720, 1240],
  '大成': [5720, 1010],
  '谷鉄高崎': [1640, 520],
  // 東部・茨城・千葉
  '谷鉄松戸': [7880, 2080],
  '谷鉄我孫子': [8820, 2080],
  '立沢': [11780, 5660],
};

const HUB_GROUPS = {
  '谷鉄東京': ['tokai:0', 'musashi-loop:0', 'tono:0', 'yoto:0'],
  '秋葉原': ['tono:2', 'asano:15'],
  '谷鉄上野': ['tohoku:0', 'tono:3', 'matsusato:0', 'asano:10'],
  '汐留': ['tokai:2', 'rinkai:0'],
  '新浜松町': ['tokai:4', 'bay-monorail:7'],
  '谷鉄品川': ['yanaka-line:0', 'tokai:7', 'bay-monorail:0', 'gotanda:3', 'oimachi:9'],
  '大井町': ['tokai:13', 'oimachi:0'],
  '谷鉄渋谷': ['yanaka-line:5', 'musashi-loop:2', 'yamanote-west:0'],
  '谷鉄調布': ['musashi-loop:7', 'yamanote-west:19'],
  '谷鉄府中': ['musashi-loop:11', 'tama:13', 'yamanote-west:24'],
  '谷鉄国分寺': ['okumusashi:31', 'tama:16'],
  '菅仙谷': ['okumusashi:20', 'tama:7'],
  '仲町': ['okumusashi:34', 'hachioji:17'],
  '谷鉄小平': ['okumusashi:36', 'hachioji:18'],
  '奈良橋': ['okumusashi:42', 'musashi-branch:2'],
  '武蔵村山': ['okumusashi:45', 'musashi-branch:0', 'musashi:0'],
  '谷鉄八王子': ['hachioji:0', 'hinotama:0'],
  '谷鉄川崎': ['tokai:27', 'hamasaki:0'],
  '谷鉄横浜': ['okumusashi:0', 'hamasaki:9'],
  '新大船': ['tokai:49', 'zushi-hayama:0'],
  '酒匂': ['tokai:75', 'sagami-tanzawa:30'],
  '小田原': ['tokai:80', 'sagami-tanzawa:35'],
  '新戸田': ['tohoku:7', 'musashi-loop:27'],
  '谷鉄大宮': ['tohoku:15', 'takasaki:0'],
  '大成': ['tohoku:17', 'takasaki:1'],
  '谷鉄松戸': ['musashi-loop:33', 'matsusato:8'],
  '谷鉄我孫子': ['matsusato:20', 'moriya:0'],
  '立沢': ['yoto:36', 'tako-branch:0'],
  '谷鉄高崎': ['takasaki:31', 'gatama:7'],
};

const HUB_BY_STOP = {};
for (const [hubId, keys] of Object.entries(HUB_GROUPS)) {
  for (const key of keys) HUB_BY_STOP[key] = hubId;
}

const MAJOR_PILL_STATIONS = new Set([
  ...Object.keys(HUB_GROUPS),
  'tokai:52', // 藤沢
  'tokai:55', // 新茅ヶ崎
  'tokai:59', // 新平塚
  'tokai:93', // 谷鉄熱海
  'tohoku:23', // 谷鉄久喜
  'tohoku:25', // 谷鉄古河
  'tohoku:28', // 谷鉄小山
  'tohoku:36', // 谷鉄宇都宮
  'tohoku:44', // 谷鉄黒磯
  'takasaki:14', // 谷鉄行田
  'takasaki:26', // 本庄
  'gatama:0', // 草津温泉
  'gatama:14', // 谷鉄軽井沢
  'matsusato:2', // 業平〈東京スカイツリー前〉
  'matsusato:30', // 谷鉄取手
  'matsusato:55', // 谷鉄潮来
  'matsusato:67', // 谷鉄鉾田
  'matsusato:78', // 谷鉄水戸
  'matsusato:87', // 城里中央
  'moriya:5', // 谷鉄守谷
  'yoto:11', // 谷鉄船橋
  'yoto:23', // 谷鉄千葉
  'yoto:38', // 富里市
  'tako-branch:11', // 多古町
  'okumusashi:5', // 新横浜
  'okumusashi:55', // 新飯能
  'okumusashi:73', // 熊谷
  'okumusashi:94', // 谷鉄秩父
  'sagami-tanzawa:0', // 橋本
  'sagami-tanzawa:14', // 谷鉄厚木
  'hachioji:9', // 谷鉄立川
  'hachioji:27', // 谷鉄清瀬
  'hinotama:9', // 谷鉄五日市
  'hinotama:15', // 神宮寺
  'musashi:5', // 谷鉄拝島
  'tama:0', // 新百合ヶ丘
  'yanaka-line:7', // 谷鉄新宿
  'yanaka-line:13', // 谷中（日暮里）
  'gotanda:0', // 五反田
  'zushi-hayama:2', // 谷鉄鎌倉
  'zushi-hayama:6', // 逗子・葉山
  'rinkai:5', // 谷中帝都国立臨海公園
  'tokyu-toya:4', // 湘南台
]);

const PLANS = {
  tokai: [
    [0, '谷鉄東京', 6950, 3980],
    [2, '汐留', 6950, 4340],
    [4, '新浜松町', 6950, 4660],
    [7, '谷鉄品川', 6520, 5090],
    [13, '大井町', 6520, 5780],
    [27, '谷鉄川崎', 5720, 6240, [[6180, 6120], [6060, 6240]]],
    [49, '新大船', 3620, 6520, [[5440, 6520]]],
    [52, '藤沢', 3240, 6520],
    [75, '酒匂', 1480, 6520],
    [80, '小田原', 1020, 6520],
    [87, '谷鉄真鶴', 380, 6520],
    [93, '谷鉄熱海', 380, 6920],
  ],
  tohoku: [
    [0, '谷鉄上野', 6950, 2560],
    [7, '新戸田', 6220, 1780, [[6950, 2510]]],
    [15, '谷鉄大宮', 5720 + P / 2, 1240, [[5720 + P / 2, 1730]]],
    [17, '大成', 5720 + P / 2, 1010],
    [23, '谷鉄久喜', 7050, 520, [[6231, 520]]],
    [28, '谷鉄小山', 8450, 520],
    [36, '谷鉄宇都宮', 10450, 520],
    [44, '谷鉄黒磯', 12220, 520],
  ],
  takasaki: [
    [0, '谷鉄大宮', 5720 - P / 2, 1240],
    [1, '大成', 5720 - P / 2, 1010],
    [14, '谷鉄行田', 3820, 520, [[5209, 520]]],
    [22, '大泉', 2840, 520],
    [26, '本庄', 2320, 520],
    [31, '谷鉄高崎', 1640, 520],
  ],
  gatama: [
    [0, '草津温泉', 380, 390],
    [7, '谷鉄高崎', 1640, 520, [[1410, 390], [1540, 520]]],
    [14, '谷鉄軽井沢', 380, 690, [[1470, 690]]],
  ],
  matsusato: [
    [0, '谷鉄上野', 6950, 2560 - P / 2],
    [2, '業平〈東京スカイツリー前〉', 7350, 2539],
    [8, '谷鉄松戸', 7880, 2080],
    [20, '谷鉄我孫子', 8820, 2080],
    [30, '谷鉄取手', 9720, 2080],
    [55, '谷鉄潮来', 12220, 2080],
    [67, '谷鉄鉾田', 12220, 1220],
    [78, '谷鉄水戸', 10850, 1040, [[12040, 1040]]],
    [87, '城里中央', 9550, 1040],
  ],
  moriya: [
    [0, '我孫子', 8820, 2080 - P],
    [5, '谷鉄守谷', 8160, 1520, [[8620, 1520]]],
  ],
  yoto: [
    [0, '谷鉄東京', 6950, 3980],
    [1, '日本橋', 7380, 3980],
    [11, '谷鉄船橋', 9020, 3980],
    [15, '谷鉄幕張', 9720, 3980],
    [23, '谷鉄千葉', 10180, 5080, [[10180, 4440]]],
    [32, '八街ろ', 11180, 5660, [[10180, 5480], [10360, 5660]]],
    [36, '立沢', 11780, 5660],
    [38, '富里市', 12220, 5220],
  ],
  'tako-branch': [
    [0, '立沢', 11780, 5660],
    [11, '多古町', 10320, 6820, [[11780, 6820]]],
  ],
  okumusashi: [
    [0, '谷鉄横浜', 4500, 6060],
    [5, '新横浜', 4100, 5660],
    [20, '菅仙谷', 3560, 4820, [[3560, 5420]]],
    [24, '新矢野口', 3560, 4425],
    [25, '多摩川', 3560, 4115],
    [31, '国分寺', 3220 + P, 3480, [[3560, 3820 - P]]],
    [34, '仲町', 3220 - P / 2, 3080],
    [36, '谷鉄小平', 3220 - P / 2, 2800],
    [42, '奈良橋', 2560, 2800],
    [45, '武蔵村山', 2060, 2800],
    [55, '新飯能', 2060, 1880],
    [73, '熊谷', 4120, 1060, [[3680, 1880], [4120, 1440]]],
    [94, '谷鉄秩父', 380, 1060],
  ],
  'musashi-branch': [
    [0, '武蔵村山', 2060, 2800 + P],
    [2, '奈良橋', 2560, 2800 + P],
    [3, '新玉川上水', 2760, 3000 + P],
  ],
  musashi: [
    [0, '武蔵村山', 2060, 2800],
    [5, '谷鉄拝島', 1480, 3120, [[1800, 3120]]],
  ],
  hachioji: [
    [0, '谷鉄八王子', 1480, 3620],
    [9, '谷鉄立川', 2380, 3620],
    [17, '仲町', 3220 + P / 2, 3080, [[2701, 3620]]],
    [18, '谷鉄小平', 3220 + P / 2, 2800],
    [27, '谷鉄清瀬', 3960, 2180, [[3860, 2180]]],
  ],
  hinotama: [
    [0, '谷鉄八王子', 1480, 3620],
    [9, '谷鉄五日市', 380, 3620],
    [15, '神宮寺', 380, 2680],
  ],
  'sagami-tanzawa': [
    [0, '橋本', 1480, 4180],
    [14, '谷鉄厚木', 1480, 5280],
    [30, '酒匂', 1480, 6520 - P],
    [35, '小田原', 1020, 6520 - P],
  ],
  tama: [
    [0, '新百合ヶ丘', 2880, 5240],
    [7, '菅仙谷', 3560 - P, 4820, [[3100 - P, 5240]]],
    [13, '谷鉄府中', 3220 - P, 4040, [[3220 - P, 4480]]],
    [16, '国分寺', 3220, 3480, [[3220 - P, 3580]]],
  ],
  'yamanote-west': [
    [0, '谷鉄渋谷', 5420 - P, 4280],
    [8, '谷鉄中野', 5020, 3480, [[5420 - P, 3838]]],
    [15, '武蔵境', 4200, 3480],
    [19, '谷鉄調布', 4280, 4280 - P, [[4200, 4158]]],
    [24, '谷鉄府中', 3220, 4040 - P, [[3460, 4280 - P]]],
  ],
  'musashi-loop': [
    [0, '谷鉄東京', 6950, 3980 + P],
    [2, '谷鉄渋谷', 5420, 4280, [[6540, 3980 + P], [6282, 4280]]],
    [7, '谷鉄調布', 4280, 4280],
    [11, '谷鉄府中', 3220, 4040, [[3460, 4280]]],
    [13, '新国分寺', 3540, 3340, [[3220, 3660]]],
    [18, '新ひばりが丘', 4180, 2580],
    [25, '谷鉄朝霧', 4980, 1780],
    [27, '新戸田', 6220, 1780],
    [31, '草加', 7440, 1780],
    [33, '谷鉄松戸', 7880, 2080, [[7580, 1780]]],
    [35, '小岩', 8040, 3120, [[8040, 2240]]],
    [39, '門前仲町', 7520, 3980 + P, [[8040, 3980 + P]]],
    [40, '谷鉄東京', 6950, 3980 + P],
  ],
  'yanaka-line': [
    [0, '谷鉄品川', 6520, 5090 - P / 2],
    [5, '谷鉄渋谷', 5420, 4280, [[6230, 5090 - P / 2]]],
    [7, '谷鉄新宿', 5420, 3720],
    [9, '高田馬場', 5420, 3320],
    [10, '目白', 5420, 3100],
    [13, '谷中（日暮里）', 6420, 2560, [[5960, 2560]]],
  ],
  tono: [
    [0, '谷鉄東京', 6950 - P, 3980],
    [1, '神田', 6950 - P, 3620],
    [2, '秋葉原', 6950 - P, 3260],
    [3, '谷鉄上野', 6950 - P, 2560],
  ],
  asano: [
    [0, '三ノ輪橋', 7720, 2360],
    [7, '浅草', 7720, 2860],
    [9, '稲荷町', 7175, 2560 + P / 2, [[7440, 2560 + P / 2]]],
    [10, '上野', 6950 + P, 2560 + P / 2],
    [15, '秋葉原', 6950 + P, 3260],
    [18, '新神田', 6950 + P, 3560],
    [23, '東京駅北口', 6950 + P, 3940],
    [24, '銀座一丁目', 6950 + P, 4140],
  ],
  rinkai: [
    [0, '汐留', 6950, 4340],
    [2, '勝どき', 7580, 4340],
    [5, '谷中帝都国立臨海公園', 8340, 5100],
  ],
  'bay-monorail': [
    [0, '谷鉄品川', 6520, 5090],
    [3, '有明', 7660, 5090],
    [4, '豊洲', 7660, 4660],
    [7, '新浜松町', 6950, 4660],
  ],
  gotanda: [
    [0, '五反田', 5840, 5090 + P / 2],
    [3, '谷鉄品川', 6520, 5090 + P / 2],
  ],
  oimachi: [
    [0, '大井町', 6520 + P, 5780],
    [9, '谷鉄品川', 6520 + P, 5090, [[6800, 5542], [6800, 5328]]],
  ],
  hamasaki: [
    [0, '谷鉄川崎', 5720, 6240],
    [9, '谷鉄横浜', 4500, 6060, [[5540, 6060]]],
  ],
  'zushi-hayama': [
    [0, '新大船', 3620, 6520],
    [2, '谷鉄鎌倉', 3960, 6860],
    [6, '逗子・葉山', 4760, 6860],
  ],
};

function octilinear(points) {
  const result = [points[0]];
  for (const end of points.slice(1)) {
    const start = result.at(-1);
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const diagonal = Math.min(Math.abs(dx), Math.abs(dy));
    if (diagonal && Math.abs(dx) !== Math.abs(dy)) {
      result.push([start[0] + Math.sign(dx) * diagonal, start[1] + Math.sign(dy) * diagonal]);
    }
    if (dx || dy) result.push(end);
  }
  return result;
}

function polylineLength(pts) {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return s;
}

function sampleAtDist(pts, targetD) {
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    const len = Math.hypot(dx, dy);
    if (acc + len >= targetD - 1e-6 || i === pts.length - 2) {
      const r = len > 0 ? Math.max(0, Math.min(1, (targetD - acc) / len)) : 0;
      return { x: pts[i][0] + dx * r, y: pts[i][1] + dy * r, dx, dy };
    }
    acc += len;
  }
  return { x: pts[0][0], y: pts[0][1], dx: 1, dy: 0 };
}

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function segIntersectsBox(p1, p2, box, pad = 20) {
  const minX = box.x - pad;
  const maxX = box.x + box.w + pad;
  const minY = box.y - pad;
  const maxY = box.y + box.h + pad;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [
    [-dx, p1[0] - minX],
    [dx, maxX - p1[0]],
    [-dy, p1[1] - minY],
    [dy, maxY - p1[1]],
  ]) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

export function buildSchematic(nationalLines) {
  const byId = new Map(nationalLines.map((l) => [l.id, l]));
  const nodes = new Map();

  const routes = ROUTE_SPECS.map((spec, order) => {
    const rawLine = byId.get(spec.id);
    if (!rawLine) throw new Error(`Missing route ${spec.id}`);
    const stationsSlice = spec.maxIdx != null ? rawLine.stations.slice(0, spec.maxIdx + 1) : rawLine.stations;
    const isLoop = !!rawLine.loop && spec.maxIdx == null;
    const plan = PLANS[spec.id];
    if (!plan) throw new Error(`Missing plan for ${spec.id}`);

    const anchors = plan.map(([stationIndex, expectedName, x, y, via = []], idx) => {
      const isClosingLoop = isLoop && idx === plan.length - 1 && stationIndex === stationsSlice.length;
      if (!isClosingLoop) {
        const st = stationsSlice[stationIndex];
        if (!st) throw new Error(`Missing station ${spec.id}[${stationIndex}]`);
        if (st.name.trim() !== expectedName.trim()) {
          throw new Error(`Mismatch ${spec.id}[${stationIndex}]: expected "${expectedName}", got "${st.name}"`);
        }
      }
      const stopKey = `${spec.id}:${stationIndex}`;
      const hubId = HUB_BY_STOP[stopKey];
      const point = x != null && y != null ? [x, y] : hubs[hubId];
      if (!point) throw new Error(`No point for ${stopKey}`);
      return { stationIndex, point, via, stopKey, hubId };
    });

    const path = [];
    const stops = [];

    for (let i = 1; i < anchors.length; i++) {
      const a = anchors[i - 1];
      const b = anchors[i];
      const segment = octilinear([a.point, ...b.via, b.point]);
      path.push(...segment.slice(i === 1 ? 0 : 1));
      const totalLen = polylineLength(segment);
      const count = b.stationIndex - a.stationIndex;

      const aId = a.hubId || a.stopKey;
      const bId = b.hubId || b.stopKey;
      const padA = MAJOR_PILL_STATIONS.has(aId) ? Math.min(64, totalLen * 0.22) : 0;
      const padB = MAJOR_PILL_STATIONS.has(bId) ? Math.min(64, totalLen * 0.22) : 0;

      for (let n = a.stationIndex; n <= b.stationIndex; n++) {
        if (n >= stationsSlice.length || stops.some((s) => s.index === n)) continue;
        let dist;
        if (n === a.stationIndex) dist = 0;
        else if (n === b.stationIndex) dist = totalLen;
        else if (count > 1) {
          const usable = Math.max(totalLen * 0.42, totalLen - padA - padB);
          const startS = (totalLen - usable) * (padA / (padA + padB || 1));
          dist = startS + (usable * (n - a.stationIndex)) / count;
        } else {
          dist = totalLen * 0.5;
        }
        const p = sampleAtDist(segment, dist);
        const st = stationsSlice[n];
        const stopKey = `${spec.id}:${n}`;
        const hubId = HUB_BY_STOP[stopKey];
        const id = hubId || stopKey;
        const displayName = (DISPLAY_NAME_OVERRIDES[stopKey] || st.name).trim();
        stops.push({ id, index: n, name: displayName, ...p });

        if (!nodes.has(id)) {
          const center = hubId ? hubs[hubId] : null;
          const ext =
            EXTERNAL_TRANSFERS[id] ||
            (id === 'matsusato:2'
              ? {
                  short: '東武スカイツリーライン・メトロ・都営・京成',
                  lines: ['東武スカイツリーライン', '東京メトロ半蔵門線', '都営浅草線', '京成押上線'],
                }
              : null);
          nodes.set(id, {
            id,
            name: hubId || displayName,
            names: [],
            routes: [],
            x: center ? center[0] : p.x,
            y: center ? center[1] : p.y,
            dx: p.dx,
            dy: p.dy,
            platforms: [],
            endpoint: false,
            firstIndex: n,
            isMajorPill: MAJOR_PILL_STATIONS.has(id),
            externalTransfers: ext ? ext.lines : [],
            transferNote: ext ? ext.short : '',
          });
        }
        const node = nodes.get(id);
        node.platforms.push({ route: spec.id, x: p.x, y: p.y });
        if (!node.names.includes(displayName)) node.names.push(displayName);
        if (!node.routes.includes(spec.id)) node.routes.push(spec.id);
        node.endpoint ||= !isLoop && (n === 0 || n === stationsSlice.length - 1);
      }
    }

    return {
      id: spec.id,
      name: rawLine.name,
      color: spec.colorOverride || rawLine.color,
      code: OFFICIAL_ROUTE_CODES[spec.id] || '',
      loop: isLoop,
      isTram: !!spec.isTram,
      path,
      stops,
      partialNote:
        spec.id === 'tokai'
          ? '谷鉄東京〜谷鉄熱海'
          : spec.id === 'tohoku'
            ? '谷鉄上野〜谷鉄黒磯'
            : spec.id === 'gatama'
              ? '草津温泉〜谷鉄軽井沢'
              : '',
    };
  });

  const stations = [...nodes.values()];

  // 東急東谷線
  const externalRoutes = [];
  const yokohamaNode = stations.find((s) => s.id === '谷鉄横浜');
  const fujisawaNode = stations.find((s) => s.id === 'tokai:52');
  if (yokohamaNode && fujisawaNode) {
    const toyaPath = octilinear([
      [yokohamaNode.x, yokohamaNode.y],
      [3600, 6060],
      [3240, 6420],
      [fujisawaNode.x, fujisawaNode.y],
    ]);
    const toyaNames = ['谷鉄横浜', '保土ケ谷', '東戸塚', '上矢部', '湘南台', '善行坂', '藤沢'];
    const toyaLen = polylineLength(toyaPath);
    const toyaStops = [];
    for (let idx = 0; idx < toyaNames.length; idx++) {
      if (idx === 0) {
        toyaStops.push({ name: toyaNames[idx], x: yokohamaNode.x, y: yokohamaNode.y, nodeId: yokohamaNode.id });
      } else if (idx === toyaNames.length - 1) {
        toyaStops.push({ name: toyaNames[idx], x: fujisawaNode.x, y: fujisawaNode.y, nodeId: fujisawaNode.id });
      } else {
        const p = sampleAtDist(toyaPath, (toyaLen * idx) / (toyaNames.length - 1));
        const sid = `tokyu-toya:${idx}`;
        stations.push({
          id: sid,
          name: toyaNames[idx],
          names: [toyaNames[idx]],
          routes: ['tokyu-toya'],
          x: p.x,
          y: p.y,
          dx: p.dx,
          dy: p.dy,
          platforms: [{ route: 'tokyu-toya', x: p.x, y: p.y }],
          endpoint: false,
          firstIndex: idx,
          isMajorPill: MAJOR_PILL_STATIONS.has(sid),
          externalTransfers: [],
          transferNote: '東急電鉄',
          isExternalStation: true,
        });
        toyaStops.push({ name: toyaNames[idx], x: p.x, y: p.y, nodeId: sid });
      }
    }
    externalRoutes.push({
      id: 'tokyu-toya',
      name: '東急東谷線',
      code: '',
      operator: '東急電鉄',
      color: '#e60012',
      path: toyaPath,
      stops: toyaStops,
    });
  }

  // 東武野田線（アーバンパークライン）：谷鉄大宮〜谷鉄船橋の薄い他社連絡ルート
  const faintExternalLines = [
    {
      id: 'tobu-noda-faint',
      name: '東武野田線（アーバンパークライン）',
      label: '東武野田線（アーバンパークライン）',
      color: '#00a6d6',
      path: octilinear([
        [5720, 1240],
        [8760, 1240],
        [9020, 1500],
        [9020, 3980],
      ]),
      labelPos: { x: 9020, y: 3120 },
    },
  ];

  const externalThroughLines = [
    {
      id: 'keio-sagamihara-through',
      routeId: 'sagami-tanzawa',
      fromId: 'sagami-tanzawa:0',
      name: '京王相模原線直通（調布・新宿方面）',
      label: '京王相模原線直通',
      color: '#dd0077',
      path: [
        [1480, 4180],
        [1880, 4180],
      ],
      labelPos: { x: 1915, y: 4180 },
      labelAnchor: 'start',
    },
    {
      id: 'tokyu-ikegami-through',
      routeId: 'gotanda',
      fromId: 'gotanda:0',
      name: '東急池上線直通（旗の台・蒲田方面）',
      label: '東急池上線直通',
      color: '#e60012',
      path: [
        [5840, 5090 + P / 2],
        [5440, 5090 + P / 2],
      ],
      labelPos: { x: 5405, y: 5090 + P / 2 },
      labelAnchor: 'end',
    },
    {
      id: 'tokyu-oimachi-through',
      routeId: 'oimachi',
      fromId: '大井町',
      name: '東急大井町線直通（自由が丘・二子玉川方面）',
      label: '東急大井町線直通',
      color: '#e60012',
      path: [
        [6520, 5780],
        [6120, 5780],
      ],
      labelPos: { x: 6085, y: 5780 },
      labelAnchor: 'end',
    },
    {
      id: 'keikyu-zushi-through',
      routeId: 'zushi-hayama',
      fromId: 'zushi-hayama:6',
      name: '京急逗子線直通（金沢八景・横浜方面）',
      label: '京急逗子線直通',
      color: '#e60012',
      path: [
        [4760, 6860],
        [5160, 6860],
      ],
      labelPos: { x: 5195, y: 6860 },
      labelAnchor: 'start',
    },
    {
      id: 'tokyu-toyoko-through',
      routeId: 'yanaka-line',
      fromId: '谷鉄渋谷',
      name: '東急東横線直通（自由が丘・横浜方面）',
      label: '東急東横線直通',
      color: '#e60012',
      path: [
        [5420, 4280],
        [5160, 4540],
      ],
      labelPos: { x: 5130, y: 4570 },
      labelAnchor: 'end',
    },
  ];

  // ===== 1. 黒塗り角丸カプセル駅（全体100%でも読める太字サイズ） =====
  const occupied = [];
  const markers = [];

  for (const s of stations) {
    if (s.isMajorPill) {
      const minPx = Math.min(...s.platforms.map((p) => p.x), s.x);
      const maxPx = Math.max(...s.platforms.map((p) => p.x), s.x);
      const minPy = Math.min(...s.platforms.map((p) => p.y), s.y);
      const maxPy = Math.max(...s.platforms.map((p) => p.y), s.y);
      const spanX = maxPx - minPx;
      const spanY = maxPy - minPy;

      const hasSub = s.name.includes('〈') && s.name.includes('〉');
      const [mainName, subName] = hasSub ? s.name.split(/(?=〈)/) : [s.name, ''];
      const isHorizCorridor = Math.abs(s.dx) > Math.abs(s.dy) * 1.2;
      const pillVertical = !hasSub && (spanX <= 10 && spanY <= 10 ? isHorizCorridor && s.name.length <= 5 : spanY > spanX + 12);
      const fontSize = s.routes.length > 1 ? 36 : hasSub ? 26 : 31;
      const chars = [...mainName];

      let pw, ph;
      if (pillVertical) {
        pw = Math.max(spanX + 44, fontSize * 1.62);
        ph = Math.max(spanY + 42, chars.length * fontSize * 1.07 + 28);
      } else if (hasSub) {
        const subSize = 13;
        const mainW = chars.reduce((w, c) => w + fontSize * 1.05, 0);
        const subW = [...subName].length * subSize * 1.02;
        pw = Math.max(spanX + 48, Math.max(mainW, subW) + 26);
        ph = Math.max(spanY + 44, fontSize + subSize + 24);
      } else {
        const textW = chars.reduce((w, c) => w + fontSize * (c.charCodeAt(0) < 128 ? 0.65 : 1.05), 0);
        pw = Math.max(spanX + 48, textW + 38);
        ph = Math.max(spanY + 44, fontSize * 1.62);
      }
      const cx = (minPx + maxPx) / 2;
      const cy = (minPy + maxPy) / 2;
      s.pill = { cx, cy, w: pw, h: ph, vertical: pillVertical, fontSize, mainName, subName };
      const pad = 7;
      const pBox = { x: cx - pw / 2 - pad, y: cy - ph / 2 - pad, w: pw + pad * 2, h: ph + pad * 2 };
      occupied.push(pBox);
      markers.push(pBox);
    } else {
      for (const p of s.platforms) {
        markers.push({ x: p.x - 20, y: p.y - 20, w: 40, h: 40 });
      }
    }
  }

  for (const t of externalThroughLines) {
    const w = t.label.length * 29 + 34;
    const h = 44;
    const bx =
      t.labelAnchor === 'end'
        ? t.labelPos.x - w
        : t.labelAnchor === 'middle'
          ? t.labelPos.x - w / 2
          : t.labelPos.x;
    const by = t.labelPos.y - h / 2;
    t.badgeBox = { x: bx, y: by, w, h };
    occupied.push({ x: bx - 6, y: by - 6, w: w + 12, h: h + 12 });
    markers.push({ x: bx - 4, y: by - 4, w: w + 8, h: h + 8 });
  }

  for (const f of faintExternalLines) {
    const w = f.label.length * 26 + 32;
    const h = 40;
    const bx = f.labelPos.x - w / 2;
    const by = f.labelPos.y - h / 2;
    f.badgeBox = { x: bx, y: by, w, h };
    occupied.push({ x: bx - 6, y: by - 6, w: w + 12, h: h + 12 });
    markers.push({ x: bx - 4, y: by - 4, w: w + 8, h: h + 8 });
  }

  const allSegments = [
    ...routes.flatMap((r) => r.path.slice(1).map((pt, i) => [r.path[i], pt])),
    ...externalRoutes.flatMap((r) => r.path.slice(1).map((pt, i) => [r.path[i], pt])),
    ...externalThroughLines.flatMap((t) => t.path.slice(1).map((pt, i) => [t.path[i], pt])),
    ...faintExternalLines.flatMap((f) => f.path.slice(1).map((pt, i) => [f.path[i], pt])),
  ];

  // ===== 2. 色付き路線名バッジ（大きくクッキリ） =====
  const BADGE_HINTS = {
    tokai: [4500, 6760],
    tohoku: [9450, 760],
    takasaki: [3300, 760],
    gatama: [920, 540],
    matsusato: [10950, 2320],
    moriya: [8350, 1340],
    yoto: [8250, 3760],
    'tako-branch': [11050, 6580],
    okumusashi: [2580, 1680],
    'musashi-branch': [2360, 3040],
    musashi: [1680, 2940],
    hachioji: [1940, 3400],
    hinotama: [920, 3400],
    'sagami-tanzawa': [1080, 4750],
    tama: [2880, 4680],
    'yamanote-west': [4620, 3260],
    'musashi-loop': [6820, 1560],
    'yanaka-line': [5020, 3940],
    tono: [6785, 2940],
    asano: [7540, 2940],
    rinkai: [8150, 4560],
    'bay-monorail': [7350, 5320],
    gotanda: [6180, 5255],
    oimachi: [7150, 5450],
    hamasaki: [5050, 5840],
    'zushi-hayama': [4350, 7040],
    'tokyu-toya': [3950, 5840],
  };

  const routeBadges = [];
  for (const r of [...routes, ...externalRoutes]) {
    const hint = BADGE_HINTS[r.id];
    if (!hint) continue;
    const labelStr = r.isTram ? `${r.name} (路面)` : r.name;
    const bw = labelStr.length * 31 + (r.code ? 96 : 36);
    const bh = 52;
    let bestBox = null;
    let bestPos = null;
    const offsets = [
      [0, 0],
      [0, -48],
      [0, 48],
      [-95, 0],
      [95, 0],
      [0, -96],
      [0, 96],
      [-170, -55],
      [170, -55],
      [-170, 55],
      [170, 55],
      [0, -145],
      [0, 145],
      [-240, 0],
      [240, 0],
    ];
    for (const [ox, oy] of offsets) {
      const cx = hint[0] + ox;
      const cy = hint[1] + oy;
      const box = { x: cx - bw / 2 - 6, y: cy - bh / 2 - 6, w: bw + 12, h: bh + 12 };
      if (box.x < 60 || box.y < 290 || box.x + box.w > sheet.width - 60 || box.y + box.h > 7040) continue;
      const hitOcc = occupied.some((o) => overlap(box, o));
      const hitMark = markers.some((m) => overlap(box, m));
      const hitSeg = allSegments.some(([p1, p2]) => segIntersectsBox(p1, p2, box, 20));
      if (!hitOcc && !hitMark && !hitSeg) {
        bestBox = box;
        bestPos = { cx, cy, w: bw, h: bh };
        break;
      }
    }
    if (bestPos) {
      occupied.push(bestBox);
      routeBadges.push({ id: r.id, code: r.code, name: r.name, color: r.color, ...bestPos });
    }
  }

  // ===== 3. 一般駅ラベル配置（29pxくっきり文字・重なり0） =====
  const regularStations = stations
    .filter((s) => !s.isMajorPill)
    .sort((a, b) => Number(b.endpoint) - Number(a.endpoint) || a.firstIndex - b.firstIndex);

  const ANGLES = [];
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    ANGLES.push([Math.cos(rad), Math.sin(rad)]);
  }

  for (const s of regularStations) {
    const size = 28;
    const chars = [...s.name];
    const horizW = chars.reduce((w, ch) => w + size * (ch.charCodeAt(0) < 128 ? 0.66 : 1.06), 0) + 12;
    const horizH = size * 1.36;
    const vertW = size * 1.38;
    const vertH = chars.length * size * 1.10 + 12;

    const isHorizTrack = Math.abs(s.dx) > Math.abs(s.dy) * 1.3;
    const isVertTrack = Math.abs(s.dy) > Math.abs(s.dx) * 1.3;
    const tLen = Math.hypot(s.dx, s.dy) || 1;
    const nx = -s.dy / tLen;
    const ny = s.dx / tLen;

    const nearbySegments = allSegments.filter(
      ([p1, p2]) =>
        Math.min(p1[0], p2[0]) <= s.x + 560 &&
        Math.max(p1[0], p2[0]) >= s.x - 560 &&
        Math.min(p1[1], p2[1]) <= s.y + 560 &&
        Math.max(p1[1], p2[1]) >= s.y - 560
    );
    const nearbyMarkers = markers.filter(
      (m) => m.x <= s.x + 560 && m.x + m.w >= s.x - 560 && m.y <= s.y + 560 && m.y + m.h >= s.y - 560
    );
    const nearbyOccupied = occupied.filter(
      (o) => o.x <= s.x + 560 && o.x + o.w >= s.x - 560 && o.y <= s.y + 560 && o.y + o.h >= s.y - 560
    );

    const candidates = [];

    const vertPenalty = isHorizTrack ? 0 : isVertTrack ? 120 : 45;
    for (const gap of [25, 35, 47, 61, 78, 98, 122, 152, 188]) {
      const dirsY = s.y < 700 ? [1, -1] : s.y > 6350 ? [-1, 1] : [-1, 1];
      for (const dirY of dirsY) {
        for (const shiftX of [0, -18, 18, -36, 36, -54, 54]) {
          const x = s.x + shiftX;
          const anchor = dirY < 0 ? 'end' : 'start';
          const y = dirY < 0 ? s.y - gap : s.y + gap;
          const topY = dirY < 0 ? y - vertH : y;
          const box = { x: x - vertW * 0.5 - 4, y: topY - 4, w: vertW + 8, h: vertH + 8 };
          candidates.push({
            vertical: true,
            x,
            y,
            anchor,
            box,
            gap: gap + Math.abs(shiftX) * 0.6,
            orientPenalty: vertPenalty + (dirY === dirsY[0] ? 0 : 6),
          });
        }
      }
    }

    const horizPenalty = isHorizTrack ? 55 : 0;
    const prefRight = s.x > 11400 ? [-1, 1] : s.x < 700 ? [1, -1] : [1, -1];
    const horizDirs = [
      [prefRight[0], 0],
      [prefRight[1], 0],
      [nx, ny],
      [-nx, -ny],
      ...ANGLES,
    ];
    for (const gap of [25, 35, 47, 61, 78, 98, 122, 152, 188, 230]) {
      for (const [vx, vy] of horizDirs) {
        const anchor = vx < -0.25 ? 'end' : vx > 0.25 ? 'start' : 'middle';
        const x = s.x + vx * gap;
        const y = s.y + vy * gap;
        const box = {
          x: x - (anchor === 'end' ? horizW : anchor === 'middle' ? horizW / 2 : 0) - 4,
          y: y - horizH / 2 - 4,
          w: horizW + 8,
          h: horizH + 8,
        };
        const alignNorm = Math.abs(vx * nx + vy * ny);
        candidates.push({
          vertical: false,
          x,
          y,
          anchor,
          box,
          gap,
          orientPenalty: horizPenalty + (1 - alignNorm) * 20,
        });
      }
    }

    let best = null;
    for (const c of candidates) {
      const b = c.box;
      if (b.x < 45 || b.y < 275 || b.x + b.w > sheet.width - 45 || b.y + b.h > 7060) continue;
      const collisions = nearbyOccupied.filter((o) => overlap(b, o)).length;
      const markerHits = nearbyMarkers.filter((m) => overlap(b, m)).length;
      const lineHits = nearbySegments.filter(([p1, p2]) => segIntersectsBox(p1, p2, b, 20)).length;
      const score = collisions * 1e7 + markerHits * 2e5 + lineHits * 5e4 + c.orientPenalty + c.gap;
      if (!best || score < best.score) {
        best = {
          x: c.x,
          y: c.y,
          anchor: c.anchor,
          box: b,
          size,
          vertical: c.vertical,
          collisions,
          markerHits,
          lineHits,
          score,
        };
        if (collisions === 0 && markerHits === 0 && lineHits === 0 && c.gap <= 30 && c.orientPenalty <= 6) break;
      }
    }
    if (!best) throw new Error(`No label space for ${s.name} (${s.id})`);
    s.label = best;
    occupied.push(best.box);
  }

  return {
    sheet,
    routes,
    externalRoutes,
    externalThroughLines,
    faintExternalLines,
    routeBadges,
    stations,
    totalStops: routes.reduce((sum, r) => sum + r.stops.length, 0),
    labelOverlaps: regularStations.reduce((n, s) => n + s.label.collisions, 0),
    labelMarkerHits: regularStations.reduce((n, s) => n + s.label.markerHits, 0),
    labelLineHits: regularStations.reduce((n, s) => n + s.label.lineHits, 0),
  };
}

