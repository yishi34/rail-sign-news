export function buildTokaiDiagram(nationalLines) {
  const tokai = nationalLines.find((l) => l.id === 'tokai');
if (!tokai) throw new Error('tokai line not found');

const rawCum = [0];
for (let i = 1; i < tokai.stations.length; i++) {
  const [lng1, lat1] = tokai.stations[i - 1].coordinates;
  const [lng2, lat2] = tokai.stations[i].coordinates;
  const d = Math.hypot((lng2 - lng1) * 91, (lat2 - lat1) * 111);
  rawCum.push(rawCum[i - 1] + Math.max(0.45, d));
}
const scaleKm = 585.0 / rawCum[rawCum.length - 1];

const MAJOR_SET = new Set([
  0, 4, 7, 13, 21, 27, 49, 52, 55, 59, 75, 80, 93, 105, 110, 121, 125, 135, 138, 156, 167, 180, 192, 214, 223, 229, 237,
  244, 258, 261, 273, 277,
]);

const stations = tokai.stations.map((s, idx) => ({
  idx,
  name: s.name,
  km: Number((rawCum[idx] * scaleKm).toFixed(1)),
  major: MAJOR_SET.has(idx),
}));

const TYPES = {
  'izumi-ko': { name: '特急いずみ（甲）', short: 'いずみ甲', color: '#dc2626', width: 3.6 },
  'izumi-otsu': { name: '特急いずみ（乙）', short: 'いずみ乙', color: '#1d4ed8', width: 3.4 },
  'izumi-alpha': { name: '特急いずみ（α）', short: 'いずみα', color: '#0f766e', width: 3.2 },
  'izumi-beta': { name: '特急いずみ（β）', short: 'いずみβ', color: '#d97706', width: 3.0 },
  'sp-rap': { name: '新快速', short: '新快', color: '#0284c7', width: 2.6 },
  exp: { name: '急行', short: '急行', color: '#ea580c', width: 2.3 },
  rap: { name: '快速', short: '快速', color: '#0ea5e9', width: 2.0 },
  loc: { name: '普通', short: '普通', color: '#15803d', width: 1.7 },
};

const STOPS = {
  'izumi-ko': new Set([0, 214, 229, 261, 277]),
  'izumi-otsu': new Set([0, 138, 214, 229, 261, 277]),
  'izumi-alpha': new Set([0, 7, 80, 93, 138, 180, 214, 229, 261, 277]),
  'izumi-beta': new Set([0, 27, 80, 93, 121, 125, 138, 180, 214, 223, 229, 258, 261, 273, 277]),
  'sp-rap': new Set([
    0, 7, 13, 21, 27, 49, 52, 55, 59, 75, 80, 93, 105, 110, 121, 125, 135, 138, 156, 167, 180, 192, 214, 223, 229, 237,
    244, 258, 261, 273, 277,
  ]),
  exp: new Set([
    0, 2, 4, 7, 13, 21, 27, 35, 40, 49, 52, 55, 59, 66, 72, 75, 80, 87, 93, 105, 110, 121, 125, 131, 135, 138, 148,
    156, 167, 180, 192, 204, 214, 223, 229, 237, 244, 252, 258, 261, 268, 273, 277,
  ]),
  rap: new Set([
    0, 1, 2, 4, 7, 13, 19, 21, 27, 31, 35, 40, 49, 52, 55, 59, 63, 66, 72, 75, 80, 87, 93, 105, 110, 121, 125, 131,
    135, 138, 145, 148, 156, 162, 167, 174, 180, 186, 192, 200, 204, 214, 220, 223, 229, 237, 244, 252, 258, 261, 268,
    273, 277,
  ]),
};

const SPEED_KMH = {
  'izumi-ko': 245,
  'izumi-otsu': 230,
  'izumi-alpha': 210,
  'izumi-beta': 185,
  'sp-rap': 105,
  exp: 86,
  rap: 72,
  loc: 52,
};

const PASSING_STATIONS = new Set([7, 13, 27, 49, 59, 80, 93, 110, 121, 138, 156, 167, 180, 192, 214, 229, 237, 258, 261]);

function buildTrain(id, number, type, dir, startIdx, endIdx, depMin, nameOverride = '') {
  const step = dir === 'down' ? 1 : -1;
  const stopSet = type === 'loc' ? null : STOPS[type];
  const speed = SPEED_KMH[type];
  const points = [];
  let t = depMin;

  for (let idx = startIdx; dir === 'down' ? idx <= endIdx : idx >= endIdx; idx += step) {
    if (idx !== startIdx) {
      const prevIdx = idx - step;
      const distKm = Math.abs(stations[idx].km - stations[prevIdx].km);
      const runMin = Math.max(type === 'loc' ? 1.2 : 0.4, (distKm / speed) * 60);
      t += runMin;
    }
    const isEnd = idx === startIdx || idx === endIdx;
    const isStop = isEnd || !stopSet || stopSet.has(idx);
    let dwell = 0;
    if (isStop && !isEnd) {
      if (type.startsWith('izumi')) dwell = 1.5;
      else if (type === 'sp-rap') dwell = PASSING_STATIONS.has(idx) ? 1.5 : 0.6;
      else if (type === 'exp' || type === 'rap') dwell = PASSING_STATIONS.has(idx) ? 2.0 : 0.6;
      else dwell = PASSING_STATIONS.has(idx) ? 2.5 : 0.5;
    }
    const arr = t;
    const dep = t + dwell;
    points.push([idx, Number(arr.toFixed(1)), Number(dep.toFixed(1)), isStop ? 1 : 0]);
    t = dep;
  }
  return {
    id,
    no: number,
    type,
    name: nameOverride || TYPES[type].name,
    dir,
    pts: points,
  };
}

const trains = [];
let seq = 1;

// 0. 始発列車：4:43 谷鉄東京発 普通 藤沢行
trains.push(buildTrain(`T${seq++}`, '101M', 'loc', 'down', 0, 52, 4 * 60 + 43, '始発 普通（藤沢行）'));

// 1. 特急いずみ（甲・乙・α・β）全線 585km (06:00〜21:00)
const izumiPatterns = [
  ['izumi-ko', 0, '特急いずみ1号（甲）', '特急いずみ2号（甲）'],
  ['izumi-alpha', 20, '特急いずみ51号（α）', '特急いずみ52号（α）'],
  ['izumi-otsu', 40, '特急いずみ21号（乙）', '特急いずみ22号（乙）'],
  ['izumi-beta', 60, '特急いずみ71号（β）', '特急いずみ72号（β）'],
];
for (let h = 6; h <= 20; h += 2) {
  for (const [tp, off, dName, uName] of izumiPatterns) {
    const dep = h * 60 + off;
    if (dep <= 21 * 60 + 10) {
      trains.push(buildTrain(`T${seq++}`, `${1000 + h * 10 + off}M`, tp, 'down', 0, 277, dep, dName));
      trains.push(buildTrain(`T${seq++}`, `${2000 + h * 10 + off}M`, tp, 'up', 277, 0, dep + 5, uName));
    }
  }
}
// 臨時/最終下り：特急いずみ197号（甲）全線通し（21:20 谷鉄東京発 → 谷鉄大阪梅田行）
trains.push(buildTrain(`T${seq++}`, '1197M', 'izumi-ko', 'down', 0, 277, 21 * 60 + 20, '特急いずみ197号（甲）'));

// 2. 関東区間ダイヤ（谷鉄東京の地下1面1線・頭端式・入線10km/h・54.6‰制約のため、
//    特急いずみ＋一部新快速・急行のみ谷鉄東京(0)発着、その他大半は谷鉄品川(7)始発・終着）
// 10分サイクル（2分間隔×5本）：0=新快/急行, 2=普通, 4=急行/快速, 6=普通, 8=新快/快速
for (let h = 5; h <= 23; h++) {
  const isPeak = (h >= 7 && h <= 8) || (h >= 18 && h <= 19); // 最混雑2分間隔（毎時30本）
  const isShoulder = h === 6 || h === 9 || h === 17 || h === 20; // 準ラッシュ3分間隔（毎時20本）

  if (isPeak) {
    for (let cyc = 0; cyc < 6; cyc++) {
      const base = h * 60 + cyc * 10;
      // 00: 新快速（奇数サイクル）または 急行（偶数サイクル）→ 小田原どまり最多
      // 谷鉄東京(0)の地下1面1線・10km/hの物理上限ギリギリ（毎時6〜8本）を狙うカツカツ配分
      // 特急いずみ(00/20/40分)と同時発車しないよう、東京発は+7分ずらす
      const tp0 = cyc % 2 === 0 ? 'sp-rap' : 'exp';
      const end0 = cyc === 0 ? 93 : 80; // 毎時1本だけ熱海、残り5本は小田原どまり
      const term0 = cyc % 2 === 0 ? 0 : 7;
      const dep0 = term0 === 0 ? base + 7 : base;
      trains.push(buildTrain(`T${seq++}`, `${3100 + seq}M`, tp0, 'down', term0, end0, dep0));
      trains.push(buildTrain(`T${seq++}`, `${3200 + seq}M`, tp0, 'up', end0, term0, base + 1));

      // 02: 普通（小田原どまり×4、新大船どまり×2）→ すべて谷鉄品川(7)発着
      const end2 = cyc % 3 === 1 ? 49 : 80;
      trains.push(buildTrain(`T${seq++}`, `${1100 + seq}M`, 'loc', 'down', 7, end2, base + 2));
      trains.push(buildTrain(`T${seq++}`, `${1200 + seq}M`, 'loc', 'up', end2, 7, base + 3));

      // 04: 急行 or 快速（すべて小田原どまり）→ 谷鉄品川(7)発着
      const tp4 = cyc % 2 === 0 ? 'exp' : 'rap';
      trains.push(buildTrain(`T${seq++}`, `${4100 + seq}M`, tp4, 'down', 7, 80, base + 4));
      trains.push(buildTrain(`T${seq++}`, `${4200 + seq}M`, tp4, 'up', 80, 7, base + 5));

      // 06: 普通（小田原どまり×4、熱海×1、新大船×1）→ 谷鉄品川(7)発着
      const end6 = cyc === 5 ? 93 : cyc === 2 ? 49 : 80;
      trains.push(buildTrain(`T${seq++}`, `${1300 + seq}M`, 'loc', 'down', 7, end6, base + 6));
      trains.push(buildTrain(`T${seq++}`, `${1400 + seq}M`, 'loc', 'up', end6, 7, base + 7));

      // 08: 快速 or 新快速（小田原どまり）→ cyc 0, 3（毎時2本）を東京(0)、残りは品川(7)
      // 東京発は14分・54分にして特急いずみ(00/20/40分)・他新快(07/27/47分)と最低6〜7分間隔を厳守
      const tp8 = cyc % 3 === 0 ? 'sp-rap' : 'rap';
      const term8 = cyc % 3 === 0 ? 0 : 7;
      const dep8 = term8 === 0 ? (cyc === 0 ? base + 14 : base + 24) : base + 8;
      trains.push(buildTrain(`T${seq++}`, `${4300 + seq}M`, tp8, 'down', term8, 80, dep8));
      trains.push(buildTrain(`T${seq++}`, `${4400 + seq}M`, tp8, 'up', 80, term8, base + 9));
    }
  } else if (isShoulder) {
    // 3分間隔（毎時20本・小田原どまり中心）：新快速・急行の一部を東京(0)に送りカツカツ化
    // 特急いずみ(00/20/40分)と最低6〜7分間隔を厳守する発車分テーブル
    const shoulderTokyoMin = { 0: 7, 4: 14, 8: 27, 12: 34, 16: 48 };
    for (let k = 0; k < 20; k++) {
      const dep = h * 60 + k * 3;
      const mod = k % 4;
      const tp = mod === 0 ? (k % 8 === 0 ? 'sp-rap' : 'exp') : mod === 2 ? 'rap' : 'loc';
      const endIdx = k % 10 === 0 ? 93 : mod === 3 ? 49 : 80;
      const term = mod === 0 ? 0 : 7;
      const finalDep = term === 0 ? h * 60 + shoulderTokyoMin[k] : dep;
      trains.push(buildTrain(`T${seq++}`, `${5100 + seq}M`, tp, 'down', term, endIdx, finalDep));
      trains.push(buildTrain(`T${seq++}`, `${5200 + seq}M`, tp, 'up', endIdx, term, dep + 1));
    }
  } else {
    // 日中・深夜（5〜6分間隔：毎時10本）：新快速のみ東京(0)、急行・快速・普通は品川(7)発着
    for (let k = 0; k < 10; k++) {
      const dep = h * 60 + k * 6;
      const tp = k % 5 === 0 ? 'sp-rap' : k % 5 === 2 ? 'exp' : k % 5 === 4 ? 'rap' : 'loc';
      const endIdx = k % 3 === 0 ? 93 : k % 5 === 3 ? 49 : 80;
      const term = tp === 'sp-rap' ? 0 : 7;
      const depOff = term === 0 ? (dep % 60 === 0 ? 10 : 0) : 0;
      trains.push(buildTrain(`T${seq++}`, `${6100 + seq}M`, tp, 'down', term, endIdx, dep + depOff));
      trains.push(buildTrain(`T${seq++}`, `${6200 + seq}M`, tp, 'up', endIdx, term, dep + 2));
    }
  }

  // 東海・名古屋圏＆関西・大阪圏ダイヤ（ラッシュ時は最低5分間隔＝毎時12本！）
  if (isPeak || isShoulder) {
    // 名古屋都市圏（豊橋・岡崎 〜 名古屋 〜 四日市・亀山）：5分間隔（毎時12本）
    for (let k = 0; k < 12; k++) {
      const dep = h * 60 + k * 5;
      const mod = k % 6;
      if (mod === 0) {
        const endW = k === 0 ? 277 : 237;
        trains.push(buildTrain(`T${seq++}`, `${3300 + seq}M`, 'sp-rap', 'down', 180, endW, dep));
        trains.push(buildTrain(`T${seq++}`, `${3400 + seq}M`, 'sp-rap', 'up', endW, 180, dep + 2));
      } else if (mod === 2) {
        trains.push(buildTrain(`T${seq++}`, `${7100 + seq}M`, 'exp', 'down', 180, 229, dep));
        trains.push(buildTrain(`T${seq++}`, `${7200 + seq}M`, 'exp', 'up', 229, 180, dep + 2));
      } else if (mod === 4) {
        trains.push(buildTrain(`T${seq++}`, `${7300 + seq}M`, 'rap', 'down', 180, 229, dep));
        trains.push(buildTrain(`T${seq++}`, `${7400 + seq}M`, 'rap', 'up', 229, 180, dep + 2));
      } else {
        const startE = mod === 3 ? 192 : 192;
        const endW = mod === 3 ? 214 : 229;
        trains.push(buildTrain(`T${seq++}`, `${7500 + seq}M`, 'loc', 'down', startE, endW, dep));
        trains.push(buildTrain(`T${seq++}`, `${7600 + seq}M`, 'loc', 'up', endW, startE, dep + 2));
      }
    }

    // 関西・大阪都市圏（伊賀上野・奈良・西大寺 〜 谷鉄大阪梅田）：5分間隔（毎時12本）
    for (let k = 0; k < 12; k++) {
      const dep = h * 60 + k * 5;
      const mod = k % 6;
      if (mod === 0) {
        trains.push(buildTrain(`T${seq++}`, `${8100 + seq}M`, 'sp-rap', 'down', 214, 277, dep + 1));
        trains.push(buildTrain(`T${seq++}`, `${8200 + seq}M`, 'sp-rap', 'up', 277, 214, dep + 3));
      } else if (mod === 2) {
        trains.push(buildTrain(`T${seq++}`, `${8300 + seq}M`, 'exp', 'down', 237, 277, dep));
        trains.push(buildTrain(`T${seq++}`, `${8400 + seq}M`, 'exp', 'up', 277, 237, dep + 2));
      } else if (mod === 4) {
        trains.push(buildTrain(`T${seq++}`, `${8500 + seq}M`, 'rap', 'down', 244, 277, dep));
        trains.push(buildTrain(`T${seq++}`, `${8600 + seq}M`, 'rap', 'up', 277, 244, dep + 2));
      } else {
        const startO = mod === 3 ? 261 : 258;
        trains.push(buildTrain(`T${seq++}`, `${8700 + seq}M`, 'loc', 'down', startO, 277, dep));
        trains.push(buildTrain(`T${seq++}`, `${8800 + seq}M`, 'loc', 'up', 277, startO, dep + 2));
      }
    }

    // 駿豆・静岡ローカル補完
    for (const m of [12, 42]) {
      const dep = h * 60 + m;
      trains.push(buildTrain(`T${seq++}`, `${500 + seq}M`, 'loc', 'down', 93, 138, dep));
      trains.push(buildTrain(`T${seq++}`, `${550 + seq}M`, 'loc', 'up', 138, 93, dep + 5));
      trains.push(buildTrain(`T${seq++}`, `${600 + seq}M`, 'loc', 'down', 138, 180, dep));
      trains.push(buildTrain(`T${seq++}`, `${650 + seq}M`, 'loc', 'up', 180, 138, dep + 8));
    }
  } else {
    // 日中・閑散時の東海・関西区間
    if (h >= 6 && h <= 22) {
      trains.push(buildTrain(`T${seq++}`, `${3300 + seq}M`, 'sp-rap', 'down', 93, 214, h * 60 + 10));
      trains.push(buildTrain(`T${seq++}`, `${3400 + seq}M`, 'sp-rap', 'up', 214, 93, h * 60 + 12));
      trains.push(buildTrain(`T${seq++}`, `${3500 + seq}M`, 'sp-rap', 'down', 214, 277, h * 60 + 15));
      trains.push(buildTrain(`T${seq++}`, `${3600 + seq}M`, 'sp-rap', 'up', 277, 214, h * 60 + 18));
    }
    for (const m of [12, 42]) {
      const dep = h * 60 + m;
      trains.push(buildTrain(`T${seq++}`, `${500 + seq}M`, 'loc', 'down', 93, 138, dep));
      trains.push(buildTrain(`T${seq++}`, `${550 + seq}M`, 'loc', 'up', 138, 93, dep + 5));
      trains.push(buildTrain(`T${seq++}`, `${600 + seq}M`, 'loc', 'down', 138, 214, dep));
      trains.push(buildTrain(`T${seq++}`, `${650 + seq}M`, 'loc', 'up', 214, 138, dep + 8));
      trains.push(buildTrain(`T${seq++}`, `${700 + seq}M`, 'loc', 'down', 214, 277, dep));
      trains.push(buildTrain(`T${seq++}`, `${750 + seq}M`, 'loc', 'up', 277, 214, dep + 4));
    }
  }
}


  return { stations, types: TYPES, trains };
}
