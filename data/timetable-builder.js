import { getAllDiagrams } from './diagram-registry.js';

export const TIMETABLE_LINE_CONFIGS = [
  {
    id: 'tokai',
    code: 'YH',
    name: '東海ライン本線',
    en: 'Tokai Main Line',
    color: '#df6721',
    bg: '#fff5ef',
    textColor: '#b4460a',
    dirDown: '下り（静岡・名古屋・大阪梅田方面）',
    dirUp: '上り（藤沢・品川・東京方面）',
    diagramHref: '/yanaka/diagram',
    description: '谷鉄東京〜谷鉄大阪梅田（585.0km・278駅）。特急いずみ（甲・乙・α・β）から各駅停車まで全列車の駅別発車時刻表です。',
  },
  {
    id: 'okumusashi',
    code: 'OM',
    name: '谷鉄 奥武蔵線',
    en: 'Okumusashi Line',
    color: '#1b7a40',
    bg: '#effaf3',
    textColor: '#14532d',
    dirDown: '下り（武蔵村山・秩父・熊谷方面）',
    dirUp: '上り（国分寺・谷鉄横浜方面）',
    diagramHref: '/yanaka/diagram/okumusashi',
    description: '谷鉄横浜〜谷鉄秩父（153.6km・95駅）。急行・普通および熊谷直通列車の駅別発車時刻表です。',
  },
  {
    id: 'matsusato',
    code: 'MS',
    name: '谷鉄 松里線',
    en: 'Matsusato Line',
    color: '#2e4a8f',
    bg: '#eef3fc',
    textColor: '#1e3a8a',
    dirDown: '下り（取手・水戸・城里中央方面）',
    dirUp: '上り（松戸・谷鉄上野方面）',
    diagramHref: '/yanaka/diagram/matsusato',
    description: '谷鉄上野〜城里中央（167.5km・88駅）。水戸・城里中央方面への急行・各駅停車の駅別発車時刻表です。',
  },
  {
    id: 'hinotama',
    code: 'HT',
    name: '谷鉄 檜多摩線',
    en: 'Hinotama Line',
    color: '#0b8a8f',
    bg: '#ecfeff',
    textColor: '#0e7490',
    dirDown: '下り（五日市・神宮寺方面）',
    dirUp: '上り（谷鉄八王子方面）',
    diagramHref: '/yanaka/diagram/hinotama',
    description: '谷鉄八王子〜神宮寺（29.3km・16駅）。市街・山間区間の駅別発車時刻表です。',
  },
  {
    id: 'tohoku',
    code: 'TH',
    name: '谷鉄 東北ライン（〜黒磯）',
    en: 'Tohoku Line',
    color: '#2468b4',
    bg: '#eff6ff',
    textColor: '#1e40af',
    dirDown: '下り（大宮・宇都宮・黒磯方面）',
    dirUp: '上り（谷鉄上野・東京方面）',
    diagramHref: '/yanaka/diagram/tohoku',
    description: '谷鉄東京・上野〜黒磯。東野線直通を含む東北ラインの駅別発車時刻表です。',
  },
];

export const TIMETABLE_LINE_MAP = Object.fromEntries(
  TIMETABLE_LINE_CONFIGS.map((cfg) => [cfg.id, cfg])
);

function shortenDest(name) {
  return name.replace(/^谷鉄/, '');
}

/**
 * ダイヤグラムデータから駅別時刻表用のコンパクトなデータを生成する。
 * 各要素をタプル配列にして静的HTML/RSCペイロードを軽量に保つ。
 */
export function buildLineTimetableData(lineId) {
  const cfg = TIMETABLE_LINE_MAP[lineId];
  if (!cfg) {
    throw new Error(`Unknown timetable line: ${lineId}`);
  }
  const all = getAllDiagrams();
  const diagram = all[lineId];
  if (!diagram) {
    throw new Error(`Diagram not found for line: ${lineId}`);
  }

  const stations = diagram.stations.map((s) => ({
    idx: s.idx,
    name: s.name,
    km: s.km,
    major: Boolean(s.major),
  }));

  const types = {};
  for (const [k, v] of Object.entries(diagram.types)) {
    types[k] = {
      name: v.name,
      short: v.short || v.name,
      color: v.color,
    };
  }

  // trainMeta: [no, typeKey, trainName, destShort, destFull, isUp(0/1), originFull]
  const trainMeta = [];
  // down/up: 駅idxごとの [depMinTenths, trainIdx, isTerminus(0/1)]
  // 発車時刻が1分単位で見やすいように整数分 (Math.round) で保持しつつ、ソート順も安定させる
  const down = Array.from({ length: stations.length }, () => []);
  const up = Array.from({ length: stations.length }, () => []);

  for (const train of diagram.trains) {
    if (!train.pts || train.pts.length === 0) continue;
    const originIdx = train.pts[0][0];
    const destIdx = train.pts[train.pts.length - 1][0];
    const originName = train.originOverride || stations[originIdx]?.name || '';
    const destName = train.destOverride || stations[destIdx]?.name || '';
    const tIdx = trainMeta.length;
    trainMeta.push([
      train.no || '',
      train.type,
      train.name || types[train.type]?.name || '',
      shortenDest(destName),
      destName,
      train.dir === 'up' ? 1 : 0,
      originName,
    ]);

    const lastPos = train.pts.length - 1;
    for (let i = 0; i < train.pts.length; i++) {
      const [sIdx, arrMin, depMin, isStop] = train.pts[i];
      if (!isStop) continue;
      if (i === lastPos) continue; // 終着駅は発車時刻表に載せない
      const target = train.dir === 'up' ? up[sIdx] : down[sIdx];
      if (!target) continue;
      target.push([Math.round(depMin), tIdx, Math.round(arrMin)]);
    }
  }

  for (let i = 0; i < stations.length; i++) {
    down[i].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    up[i].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }

  // 全駅合計の発車本数（簡易サマリー）
  const trainCount = trainMeta.length;

  return {
    config: cfg,
    stations,
    types,
    trainMeta,
    down,
    up,
    trainCount,
  };
}
