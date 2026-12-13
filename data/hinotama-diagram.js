export function buildHinotamaDiagram(nationalLines) {
  const kmlLine = nationalLines.find((l) => l.id === 'hinotama');
  if (!kmlLine) throw new Error('hinotama line not found');

  const totalKm = 29.3;
  const rawCum = [0];
  for (let i = 1; i < kmlLine.stations.length; i++) {
    const [lng1, lat1] = kmlLine.stations[i - 1].coordinates;
    const [lng2, lat2] = kmlLine.stations[i].coordinates;
    const d = Math.hypot((lng2 - lng1) * 91, (lat2 - lat1) * 111);
    rawCum.push(rawCum[i - 1] + Math.max(0.45, d));
  }
  const scaleKm = totalKm / rawCum[rawCum.length - 1];

  const MAJOR_SET = new Set([0, 5, 9, 13, 15]);
  const stations = kmlLine.stations.map((s, idx) => ({
    idx,
    name: s.name.trim(),
    km: Number((rawCum[idx] * scaleKm).toFixed(1)),
    major: MAJOR_SET.has(idx),
  }));

  const TYPES = {
    loc: { name: '各駅停車', short: '各停', color: '#1b7a40', width: 2.0 },
  };

  const SPEED_KMH = 44;
  const PASSING_HUBS = new Set([5, 9, 13]);

  function buildTrain(id, number, dir, startIdx, endIdx, depMin, nameOverride = '') {
    const step = dir === 'down' ? 1 : -1;
    const points = [];
    let t = depMin;

    for (let idx = startIdx; dir === 'down' ? idx <= endIdx : idx >= endIdx; idx += step) {
      if (idx !== startIdx) {
        const prevIdx = idx - step;
        const distKm = Math.abs(stations[idx].km - stations[prevIdx].km);
        const runMin = Math.max(1.2, (distKm / SPEED_KMH) * 60);
        t += runMin;
      }
      const isEnd = idx === startIdx || idx === endIdx;
      const dwell = isEnd ? 0 : PASSING_HUBS.has(idx) ? 1.5 : 0.4;
      const arr = t;
      const dep = t + dwell;
      points.push([idx, Number(arr.toFixed(1)), Number(dep.toFixed(1)), 1]);
      t = dep;
    }

    return {
      id,
      no: number,
      type: 'loc',
      name: nameOverride || '各駅停車',
      dir,
      pts: points,
    };
  }

  const trains = [];
  let seq = 1;

  // 始発：5:10 谷鉄八王子発 神宮寺行
  trains.push(buildTrain(`HT-${seq++}`, '101M', 'down', 0, 15, 5 * 60 + 10, '始発 各駅停車（神宮寺行）'));
  trains.push(buildTrain(`HT-${seq++}`, '102M', 'up', 15, 0, 5 * 60 + 20, '始発 各駅停車（谷鉄八王子行）'));

  for (let h = 6; h <= 23; h++) {
    const isPeak = (h >= 7 && h <= 8) || (h >= 18 && h <= 19);
    const deps = isPeak ? [0, 15, 30, 45] : h === 23 ? [10, 45] : [5, 35];

    deps.forEach((m, k) => {
      const dep = h * 60 + m;
      const toEnd = h === 23 ? k === 0 : k === 0 || (isPeak && k === 2);
      const endIdx = toEnd ? 15 : 9;
      const dest = toEnd ? '神宮寺' : '谷鉄五日市';

      trains.push(buildTrain(`HT-${seq++}`, `${1000 + seq}M`, 'down', 0, endIdx, dep, `各駅停車（${dest}行）`));
      if (h < 23 || k === 0) {
        trains.push(
          buildTrain(`HT-${seq++}`, `${2000 + seq}M`, 'up', endIdx, 0, dep + 8, '各駅停車（谷鉄八王子行）')
        );
      }
    });
  }

  return { stations, types: TYPES, trains };
}
