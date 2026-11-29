import { EXTERNAL_TRANSFERS } from './external-transfers.js';

// 白紙シート（日本地図なし・全41路線の線形再現＋見やすい駅名ラベル用広大キャンバス）
export const sheet = { width: 56000, height: 36000 };
const MAP_TOP = 550;
const MAP_BOTTOM = sheet.height - 1450; // 34550

function erf(x) {
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}
const boost = (v, c, w, amp) => amp * 0.5 * (1 + erf((v - c) / w));

// 1次元単調ガウス拡大（路線の東西南北・線形トポロジーを100%保持しつつ、駅密集地域をゆったり拡大）
function rawMapLng(lng) {
  return (
    (lng - 130.35) * 1950 +
    boost(lng, 139.66, 0.58, 16500) + // 首都圏広域（都心・多摩・横浜・千葉・埼玉）
    boost(lng, 139.755, 0.085, 9200) + // 都心コア（品川・大井町・東京・秋葉原・上野・浅草）
    boost(lng, 139.48, 0.16, 3200) +  // 多摩・武蔵野コア
    boost(lng, 140.88, 0.10, 2000) +  // 仙台コア
    boost(lng, 135.55, 0.42, 6500) +  // 京阪神・奈良を広げる
    boost(lng, 136.90, 0.35, 2200) +  // 名古屋・岐阜
    boost(lng, 138.30, 0.45, 2400) +  // 静岡・長野・上田
    boost(lng, 133.92, 0.35, 1800) +  // 岡山・高松
    boost(lng, 132.50, 0.30, 1800) +  // 広島・呉
    boost(lng, 130.60, 0.35, 2000)    // 福岡・北九州・熊本
  );
}

function rawMapLat(lat) {
  const b = (v) =>
    boost(v, 35.66, 0.50, 14200) +  // 首都圏広域南北
    boost(v, 35.655, 0.085, 9200) + // 都心コア南北（大井町〜品川〜東京〜上野〜浅草）
    boost(v, 35.66, 0.14, 2800) +   // 多摩南北
    boost(v, 34.70, 0.38, 5200) +   // 京阪神南北
    boost(v, 35.18, 0.32, 1800) +   // 名古屋・東海
    boost(v, 36.45, 0.38, 2200) +   // 高崎・長野
    boost(v, 38.25, 0.09, 2400) +   // 仙台・山形コア
    boost(v, 38.26, 0.32, 1400);    // 東北中南部
  return (39.75 - lat) * 2150 + (b(39.75) - b(lat));
}

// 路線範囲 (lng: 130.40..141.20, lat: 31.58..39.71) をシート中央へスケーリング配置
const X_MIN_RAW = rawMapLng(130.38);
const X_MAX_RAW = rawMapLng(141.22);
const Y_MIN_RAW = rawMapLat(39.72);
const Y_MAX_RAW = rawMapLat(31.56);

const PAD_X = 950;
const PAD_Y = 380;
const SCALE_X = (sheet.width - PAD_X * 2) / (X_MAX_RAW - X_MIN_RAW);
const SCALE_Y = (MAP_BOTTOM - MAP_TOP - PAD_Y * 2) / (Y_MAX_RAW - Y_MIN_RAW);

function proj(lng, lat) {
  return [
    PAD_X + (rawMapLng(lng) - X_MIN_RAW) * SCALE_X,
    MAP_TOP + PAD_Y + (rawMapLat(lat) - Y_MIN_RAW) * SCALE_Y,
  ];
}

// 同名異駅を誤統合しない明示的な乗換ハブ定義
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
  '金剛沢': ['tohoku:90', 'yamagata:7'],
  '谷鉄仙台': ['tohoku:95', 'yamagata:0'],
  '上諏訪': ['toyama:65', 'kitadake-climb:0', 'nagano:0'],
  '谷鉄長野': ['gatama:35', 'nagano:23'],
  '新富士': ['tokai:125', 'toyama:0'],
  '谷鉄名古屋': ['tokai:214', 'meifu:0'],
  '谷鉄西大寺': ['tokai:261', 'daira:0', 'wakayama:0'],
  '谷鉄高槻': ['daira:23', 'osaka:16'],
  '谷鉄大阪梅田': ['tokai:277', 'sanyo:0'],
  '和気': ['sanyo:40', 'tsuyama:0'],
  '谷鉄岡山': ['sanyo:46', 'setouchi:0'],
  '海田市': ['sanyo:78', 'fuchucho-branch:0', 'kure-branch:0'],
  '谷鉄門司港': ['sanyo:145', 'kyushu:0'],
  '谷鉄熊本': ['kyushu:79', 'oita:0'],
};

const DISPLAY_NAME_OVERRIDES = {
  'okumusashi:31': '谷鉄国分寺',
  'tama:16': '谷鉄国分寺',
  'asano:23': '東京北口',
  'matsusato:23': '新つくし野',
  'matsusato:26': '新布施',
};

const HUB_BY_STOP = {};
for (const [hubId, keys] of Object.entries(HUB_GROUPS)) {
  for (const key of keys) HUB_BY_STOP[key] = hubId;
}

// 並走路線が重なって見えなくなるのを防ぐ平行オフセット
const PARALLEL_OFFSET = {
  nagano: 44,
  gatama: -44,
  yamagata: -48,
  takasaki: -48,
  tono: -46,
  asano: 46,
  'musashi-loop': 46,
  'yamanote-west': -46,
  tama: -44,
  'musashi-branch': 44,
  'bay-monorail': 48,
  oimachi: 48,
  'kitadake-climb': -48,
};

function perpDist(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function simplify(pts, eps) {
  if (pts.length <= 2) return pts;
  let maxD = 0;
  let idx = 0;
  const end = pts.length - 1;
  for (let i = 1; i < end; i++) {
    const d = perpDist(pts[i], pts[0], pts[end]);
    if (d > maxD) {
      maxD = d;
      idx = i;
    }
  }
  if (maxD > eps) {
    const left = simplify(pts.slice(0, idx + 1), eps);
    const right = simplify(pts.slice(idx), eps);
    return left.slice(0, -1).concat(right);
  }
  return [pts[0], pts[end]];
}

function projectOntoPolyline(pt, poly) {
  let bestDist = Infinity;
  let bestS = 0;
  let acc = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    const a = poly[i];
    const b = poly[i + 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const lenSq = dx * dx + dy * dy;
    const segLen = Math.sqrt(lenSq);
    const t = lenSq > 0 ? Math.max(0, Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / lenSq)) : 0;
    const px = a[0] + dx * t;
    const py = a[1] + dy * t;
    const d = Math.hypot(pt[0] - px, pt[1] - py);
    if (d < bestDist) {
      bestDist = d;
      bestS = acc + segLen * t;
    }
    acc += segLen;
  }
  return bestS;
}

function samplePolylineAtS(poly, targetS) {
  let acc = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    const a = poly[i];
    const b = poly[i + 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const segLen = Math.hypot(dx, dy);
    if (acc + segLen >= targetS - 1e-6 || i === poly.length - 2) {
      const t = segLen > 0 ? Math.max(0, Math.min(1, (targetS - acc) / segLen)) : 0;
      return { x: a[0] + dx * t, y: a[1] + dy * t, dx, dy };
    }
    acc += segLen;
  }
  return { x: poly[0][0], y: poly[0][1], dx: 1, dy: 0 };
}

function offsetPolyline(poly, offset, isClosed = false) {
  if (!offset || poly.length < 2) return poly;
  const n = poly.length;
  return poly.map((pt, i) => {
    const prev = isClosed && i === 0 ? poly[n - 2] : poly[Math.max(0, i - 1)];
    const next = isClosed && i === n - 1 ? poly[1] : poly[Math.min(n - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    return [pt[0] + nx * offset, pt[1] + ny * offset];
  });
}

function getAlignedRawLine(line) {
  const stPts = line.stations.map((s) => proj(s.coordinates[0], s.coordinates[1]));
  if (line.loop || !Array.isArray(line.shape) || line.shape.length < 2) {
    return line.loop ? [...stPts, stPts[0]] : stPts;
  }
  const projRaw = line.shape.map(([lng, lat]) => proj(lng, lat));
  const firstSt = stPts[0];
  const lastSt = stPts[stPts.length - 1];
  const dFwd =
    Math.hypot(projRaw[0][0] - firstSt[0], projRaw[0][1] - firstSt[1]) +
    Math.hypot(projRaw[projRaw.length - 1][0] - lastSt[0], projRaw[projRaw.length - 1][1] - lastSt[1]);
  const dRev =
    Math.hypot(projRaw[projRaw.length - 1][0] - firstSt[0], projRaw[projRaw.length - 1][1] - firstSt[1]) +
    Math.hypot(projRaw[0][0] - lastSt[0], projRaw[0][1] - lastSt[1]);
  return dRev < dFwd ? [...projRaw].reverse() : projRaw;
}

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// 線分 [p1, p2] と矩形 box の交差判定（路線幅30px＋白フチ分のクリアランス pad=22）
function segIntersectsBox(p1, p2, box, pad = 22) {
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

export function buildNationalSchematic(source) {
  if (!Array.isArray(source) || source.length === 0) {
    throw new Error('Missing KML route source');
  }

  const lineMap = new Map(source.map((l) => [l.id, l]));
  const hubCenters = {};
  for (const [hubId, keys] of Object.entries(HUB_GROUPS)) {
    let sx = 0;
    let sy = 0;
    let c = 0;
    for (const key of keys) {
      const [lid, idxStr] = key.split(':');
      const st = lineMap.get(lid)?.stations[Number(idxStr)];
      if (st) {
        const [x, y] = proj(st.coordinates[0], st.coordinates[1]);
        sx += x;
        sy += y;
        c++;
      }
    }
    hubCenters[hubId] = [sx / c, sy / c];
  }

  const nodes = new Map();
  const routes = source.map((line, lineOrder) => {
    const stProj = line.stations.map((s, idx) => {
      const key = `${line.id}:${idx}`;
      const hubId = HUB_BY_STOP[key];
      return hubId ? hubCenters[hubId] : proj(s.coordinates[0], s.coordinates[1]);
    });

    const rawLine = getAlignedRawLine(line);
    const rawS = line.stations.map((_, idx) => projectOntoPolyline(stProj[idx], rawLine));

    const anchorIndices = [];
    for (let i = 0; i < line.stations.length; i++) {
      if (i === 0 || i === line.stations.length - 1 || HUB_BY_STOP[`${line.id}:${i}`]) {
        anchorIndices.push(i);
      }
    }
    if (line.loop) anchorIndices.push(line.stations.length);

    const basePath = [];
    const sections = [];

    for (let aIdx = 0; aIdx < anchorIndices.length - 1; aIdx++) {
      const iStart = anchorIndices[aIdx];
      const iEnd = anchorIndices[aIdx + 1];
      const isClosing = line.loop && iEnd === line.stations.length;
      const pStart = stProj[iStart];
      const pEnd = isClosing ? stProj[0] : stProj[iEnd];

      let subRaw = [];
      if (!isClosing && rawS[iEnd] > rawS[iStart] + 20) {
        subRaw.push(pStart);
        let acc = 0;
        for (let k = 0; k < rawLine.length - 1; k++) {
          const segLen = Math.hypot(rawLine[k + 1][0] - rawLine[k][0], rawLine[k + 1][1] - rawLine[k][1]);
          const nextAcc = acc + segLen;
          if (nextAcc > rawS[iStart] + 25 && nextAcc < rawS[iEnd] - 25) {
            subRaw.push(rawLine[k + 1]);
          }
          acc = nextAcc;
        }
        subRaw.push(pEnd);
      } else {
        subRaw = isClosing ? [pStart, pEnd] : stProj.slice(iStart, iEnd + 1);
      }

      const avgLng = line.stations[iStart].coordinates[0];
      const avgLat = line.stations[iStart].coordinates[1];
      const inKanto = avgLng >= 138.9 && avgLng <= 140.8 && avgLat >= 35.1 && avgLat <= 36.5;
      const eps = inKanto ? 68 : 115;
      let simpSeg = simplify(subRaw, eps);
      if (simpSeg.length > 2) {
        const cleaned = [simpSeg[0]];
        for (let k = 1; k < simpSeg.length - 1; k++) {
          if (Math.hypot(simpSeg[k][0] - cleaned.at(-1)[0], simpSeg[k][1] - cleaned.at(-1)[1]) >= 65) {
            cleaned.push(simpSeg[k]);
          }
        }
        cleaned.push(simpSeg.at(-1));
        simpSeg = cleaned;
      }

      const vStart = aIdx === 0 ? 0 : basePath.length - 1;
      basePath.push(...simpSeg.slice(aIdx === 0 ? 0 : 1));
      const vEnd = basePath.length - 1;
      sections.push({ iStart, iEnd, isClosing, vStart, vEnd });
    }

    const pOff = PARALLEL_OFFSET[line.id] || 0;
    const offsetBase = pOff ? offsetPolyline(basePath, pOff, !!line.loop) : basePath;
    const path = offsetBase.map(([x, y]) => [
      Math.max(120, Math.min(sheet.width - 120, x)),
      Math.max(MAP_TOP, Math.min(MAP_BOTTOM, y)),
    ]);

    const stops = [];
    for (const { iStart, iEnd, isClosing, vStart, vEnd } of sections) {
      if (isClosing) continue;
      const simpSeg = path.slice(vStart, vEnd + 1);
      const segTotal = simpSeg.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - simpSeg[i][0], p[1] - simpSeg[i][1]), 0);
      const count = iEnd - iStart;
      const cumDist = [0];
      for (let k = iStart + 1; k <= iEnd; k++) {
        cumDist.push(cumDist.at(-1) + Math.hypot(stProj[k][0] - stProj[k - 1][0], stProj[k][1] - stProj[k - 1][1]));
      }
      const rawTotal = cumDist.at(-1) || 1;

      for (let n = iStart; n <= iEnd; n++) {
        if (stops.some((s) => s.index === n)) continue;
        const tGeo = cumDist[n - iStart] / rawTotal;
        const tUni = count > 0 ? (n - iStart) / count : 0;
        // 本来の駅位置比率と均等配置をブレンドし、極端な駅団子を防ぎつつ線形を忠実再現
        const t = tGeo * 0.45 + tUni * 0.55;
        const p = samplePolylineAtS(simpSeg, segTotal * t);

        const station = line.stations[n];
        const stopKey = `${line.id}:${n}`;
        const hubId = HUB_BY_STOP[stopKey];
        const id = hubId || stopKey;
        const displayName = DISPLAY_NAME_OVERRIDES[stopKey] || station.name;
        stops.push({ id, index: n, name: station.name, ...p });

        if (!nodes.has(id)) {
          const center = hubId ? hubCenters[hubId] : null;
          const ext = EXTERNAL_TRANSFERS[id] || null;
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
            externalTransfers: ext ? ext.lines : [],
            transferNote: ext ? ext.short : '',
          });
        }
        const node = nodes.get(id);
        node.platforms.push({ route: line.id, x: p.x, y: p.y });
        if (!node.names.includes(displayName)) node.names.push(displayName);
        if (!node.routes.includes(line.id)) node.routes.push(line.id);
        node.endpoint ||= !line.loop && (n === 0 || n === line.stations.length - 1);
      }
    }

    return {
      id: line.id,
      name: line.name,
      color: line.color,
      code: String(lineOrder + 1).padStart(2, '0'),
      loop: !!line.loop,
      path,
      stops,
    };
  });

  const stations = [...nodes.values()].sort(
    (a, b) => b.routes.length - a.routes.length || Number(b.endpoint) - Number(a.endpoint) || a.firstIndex - b.firstIndex
  );

  // 東急東谷線（谷鉄横浜〜藤沢、実地理線形に沿った直線折れ線・自社路線枠には含めない）
  const externalRoutes = [];
  const yokohamaNode = stations.find((s) => s.id === '谷鉄横浜');
  const fujisawaNode = stations.find((s) => s.id === 'tokai:52');
  if (yokohamaNode && fujisawaNode) {
    const toyaGeo = [
      [yokohamaNode.x, yokohamaNode.y],
      proj(139.595, 35.448), // 保土ケ谷
      proj(139.556, 35.430), // 東戸塚
      proj(139.525, 35.418), // 上矢部
      proj(139.466, 35.396), // 湘南台
      proj(139.473, 35.362), // 善行坂
      [fujisawaNode.x, fujisawaNode.y],
    ];
    const toyaPath = simplify(toyaGeo, 35);
    const toyaNames = ['谷鉄横浜', '保土ケ谷', '東戸塚', '上矢部', '湘南台', '善行坂', '藤沢'];
    const toyaTotal = toyaPath.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - toyaPath[i][0], p[1] - toyaPath[i][1]), 0);
    const toyaStops = [];
    for (let idx = 0; idx < toyaNames.length; idx++) {
      if (idx === 0) {
        toyaStops.push({ name: toyaNames[idx], x: yokohamaNode.x, y: yokohamaNode.y, nodeId: yokohamaNode.id });
      } else if (idx === toyaNames.length - 1) {
        toyaStops.push({ name: toyaNames[idx], x: fujisawaNode.x, y: fujisawaNode.y, nodeId: fujisawaNode.id });
      } else {
        const p = samplePolylineAtS(toyaPath, (toyaTotal * idx) / (toyaNames.length - 1));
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
      operator: '東急電鉄',
      color: '#e60012',
      path: toyaPath,
      stops: toyaStops,
    });
  }

  // 他社線直通（5路線：五反田は「東急池上線直通」に修正！）
  const externalThroughLines = [];
  const addThrough = (id, routeId, stId, name, label, color, targetLngLat, anchor = 'start', arrowLen = 260) => {
    const st = stations.find((s) => s.id === stId);
    if (!st) return;
    const plat = st.platforms.find((p) => p.route === routeId) || st;
    const [rawTx, rawTy] = proj(targetLngLat[0], targetLngLat[1]);
    const vx = rawTx - plat.x;
    const vy = rawTy - plat.y;
    const vLen = Math.hypot(vx, vy) || 1;
    const tx = plat.x + (vx / vLen) * arrowLen;
    const ty = plat.y + (vy / vLen) * arrowLen;
    externalThroughLines.push({
      id,
      routeId,
      fromId: st.id,
      name,
      label,
      color,
      path: [
        [plat.x, plat.y],
        [tx, ty],
      ],
      labelPos: { x: tx + (anchor === 'end' ? -48 : 48), y: ty },
      labelAnchor: anchor,
    });
  };

  addThrough('keio-sagamihara-through', 'sagami-tanzawa', 'sagami-tanzawa:0', '京王線直通（調布・新宿方面）', '京王線直通', '#dd0077', [139.425, 35.625], 'start', 240);
  addThrough('midosuji-through', 'daira', 'daira:31', '大阪メトロ御堂筋線直通（新大阪・梅田・千里中央方面）', '大阪メトロ御堂筋線直通', '#e5171f', [135.468, 34.748], 'end', 190);
  addThrough('tokyu-ikegami-through', 'gotanda', 'gotanda:0', '東急池上線直通（旗の台・蒲田方面）', '東急池上線直通', '#e60012', [139.705, 35.612], 'end', 260);
  addThrough('tokyu-oimachi-through', 'oimachi', '大井町', '東急大井町線直通（自由が丘・二子玉川方面）', '東急大井町線直通', '#e60012', [139.705, 35.603], 'end', 260);
  addThrough('keikyu-zushi-through', 'zushi-hayama', 'zushi-hayama:6', '京急逗子線直通（金沢八景・横浜方面）', '京急逗子線直通', '#e60012', [139.630, 35.330], 'start', 240);

  // ===== 厳密ラベル配置（文字重なり0・駅丸重なり0・路線の線との重なり0） =====
  const occupied = [];
  const markers = stations.flatMap((s) => {
    const pad = s.externalTransfers?.length ? 32 : 24;
    return [
      { x: s.x - pad, y: s.y - pad, w: pad * 2, h: pad * 2 },
      ...s.platforms.map((p) => ({ x: p.x - 24, y: p.y - 24, w: 48, h: 48 })),
    ];
  });
  const allSegments = [
    ...routes.flatMap((r) => r.path.slice(1).map((pt, i) => [r.path[i], pt])),
    ...externalRoutes.flatMap((r) => r.path.slice(1).map((pt, i) => [r.path[i], pt])),
    ...externalThroughLines.flatMap((t) => t.path.slice(1).map((pt, i) => [t.path[i], pt])),
    ...stations
      .filter((s) => s.routes.length > 1)
      .flatMap((s) => s.platforms.map((p) => [[s.x, s.y], [p.x, p.y]])),
  ];

  for (const t of externalThroughLines) {
    const labelW = t.label.length * 44 + 28;
    const boxX = t.labelAnchor === 'end' ? t.labelPos.x - labelW + 10 : t.labelPos.x - 10;
    occupied.push({ x: boxX, y: t.labelPos.y - 36, w: labelW, h: 72 });
  }

  // 24方位の放射探索ベクトル
  const ANGLES = [];
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    ANGLES.push([Math.cos(rad), Math.sin(rad)]);
  }

  for (const s of stations) {
    const isHub = s.routes.length > 1;
    const size = isHub ? 54 : 38;
    const chars = [...s.name.trimEnd()];
    const charScale = isHub ? 1.10 : 1.07;
    const horizW = chars.reduce((w, ch) => w + size * (ch.charCodeAt(0) < 128 ? 0.68 : charScale), 0) + (isHub ? 20 : 16);
    const horizH = size * 1.42;
    const vertW = size * 1.44;
    const vertH = chars.length * size * 1.15 + 14;

    const minPx = Math.min(...s.platforms.map((p) => p.x), s.x);
    const maxPx = Math.max(...s.platforms.map((p) => p.x), s.x);
    const minPy = Math.min(...s.platforms.map((p) => p.y), s.y);
    const maxPy = Math.max(...s.platforms.map((p) => p.y), s.y);

    // 線路の法線方向を優先するため単位法線ベクトルを算出
    const tLen = Math.hypot(s.dx, s.dy) || 1;
    const nx = -s.dy / tLen;
    const ny = s.dx / tLen;
    const isHorizontalTrack = Math.abs(s.dx) > Math.abs(s.dy) * 1.35;

    const nearbySegments = allSegments.filter(
      ([p1, p2]) =>
        Math.min(p1[0], p2[0]) <= maxPx + 950 &&
        Math.max(p1[0], p2[0]) >= minPx - 950 &&
        Math.min(p1[1], p2[1]) <= maxPy + 950 &&
        Math.max(p1[1], p2[1]) >= minPy - 950
    );
    const nearbyMarkers = markers.filter(
      (m) => m.x <= maxPx + 950 && m.x + m.w >= minPx - 950 && m.y <= maxPy + 950 && m.y + m.h >= minPy - 950
    );
    const nearbyOccupied = occupied.filter(
      (o) => o.x <= maxPx + 950 && o.x + o.w >= minPx - 950 && o.y <= maxPy + 950 && o.y + o.h >= minPy - 950
    );

    const candidates = [];

    // 縦書き候補（特に東西方向の線路に対して上下にスッキリ配置できる）
    if (isHorizontalTrack || !isHub) {
      const orientPenalty = isHorizontalTrack ? 0 : 90;
      for (const gap of [34, 46, 60, 76, 96, 120, 148, 182, 220, 265]) {
        for (const dirY of [-1, 1]) {
          for (const shiftX of [0, -24, 24, -48, 48, -76, 76]) {
            const x = s.x + shiftX;
            const anchor = dirY < 0 ? 'end' : 'start';
            const y = dirY < 0 ? minPy - gap : maxPy + gap;
            const topY = dirY < 0 ? y - vertH : y;
            const box = { x: x - vertW * 0.5 - 6, y: topY - 6, w: vertW + 12, h: vertH + 12 };
            candidates.push({
              vertical: true,
              x,
              y,
              anchor,
              box,
              gap: gap + Math.abs(shiftX) * 0.5,
              orientPenalty,
            });
          }
        }
      }
    }

    // 横書き候補（線路法線方向および24方位放射探索）
    const horizOrientPenalty = isHorizontalTrack && !isHub ? 45 : 0;
    const dirs = [[nx, ny], [-nx, -ny], ...ANGLES];
    for (const gap of [34, 46, 60, 76, 96, 120, 148, 182, 220, 265, 315]) {
      for (const [vx, vy] of dirs) {
        const anchor = vx < -0.25 ? 'end' : vx > 0.25 ? 'start' : 'middle';
        const baseX = vx > 0.25 ? maxPx : vx < -0.25 ? minPx : s.x;
        const baseY = vy > 0.25 ? maxPy : vy < -0.25 ? minPy : s.y;
        const x = baseX + vx * gap;
        const y = baseY + vy * gap;
        const box = {
          x: x - (anchor === 'end' ? horizW : anchor === 'middle' ? horizW / 2 : 0) - 6,
          y: y - horizH / 2 - 6,
          w: horizW + 12,
          h: horizH + 12,
        };
        // 法線方向に近いほど優先度アップ
        const alignNorm = Math.abs(vx * nx + vy * ny);
        candidates.push({
          vertical: false,
          x,
          y,
          anchor,
          box,
          gap,
          orientPenalty: horizOrientPenalty + (1 - alignNorm) * 25,
        });
      }
    }

    let best = null;
    for (const c of candidates) {
      const b = c.box;
      if (b.x < 40 || b.y < MAP_TOP - 80 || b.x + b.w > sheet.width - 40 || b.y + b.h > MAP_BOTTOM + 60) {
        continue;
      }
      const collisions = nearbyOccupied.filter((o) => overlap(b, o)).length;
      const markerHits = nearbyMarkers.filter((m) => overlap(b, m)).length;
      const lineHits = nearbySegments.filter(([p1, p2]) => segIntersectsBox(p1, p2, b, 24)).length;
      const score = collisions * 1e7 + markerHits * 2e5 + lineHits * 5e4 + c.orientPenalty + c.gap;
      if (!best || score < best.score) {
        best = {
          x: c.x,
          y: c.y,
          anchor: c.anchor,
          box: b,
          score,
          size,
          distance: c.gap,
          vertical: c.vertical,
          collisions,
          markerHits,
          lineHits,
        };
        if (collisions === 0 && markerHits === 0 && lineHits === 0 && c.gap <= 45) break;
      }
    }

    if (!best) throw new Error(`No label space for ${s.name} (${s.id})`);
    s.label = best;
    occupied.push(best.box);
  }

  return {
    routes,
    externalRoutes,
    stations,
    externalThroughLines,
    sheet,
    totalStops: routes.reduce((sum, r) => sum + r.stops.length, 0),
    labelOverlaps: stations.reduce((n, s) => n + s.label.collisions, 0),
    labelMarkerHits: stations.reduce((n, s) => n + s.label.markerHits, 0),
    labelLineHits: stations.reduce((n, s) => n + s.label.lineHits, 0),
  };
}
