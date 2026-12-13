export function buildOkumusashiDiagram(nationalLines, yanakaData) {
  const kmlLine = nationalLines.find((l) => l.id === 'okumusashi');
  if (!kmlLine) throw new Error('okumusashi line not found');

  const rmLine = (yanakaData.routemap?.lines || []).find((l) => l.id === 'okumusashi');
  const omTimetable = (yanakaData.timetable?.items || []).find((t) => t.code === 'OM');
  if (!omTimetable) throw new Error('OM timetable not found');

  const totalKm = rmLine?.distanceKm || 153.6;
  const rawCum = [0];
  for (let i = 1; i < kmlLine.stations.length; i++) {
    const [lng1, lat1] = kmlLine.stations[i - 1].coordinates;
    const [lng2, lat2] = kmlLine.stations[i].coordinates;
    const d = Math.hypot((lng2 - lng1) * 91, (lat2 - lat1) * 111);
    rawCum.push(rawCum[i - 1] + Math.max(0.45, d));
  }
  const scaleKm = totalKm / rawCum[rawCum.length - 1];

  // 急行停車駅（yanaka.json の rank >= 2）＋主要乗換駅
  const expStopIndices = new Set();
  if (rmLine?.stations) {
    rmLine.stations.forEach((s, idx) => {
      if ((s.rank || 1) >= 2) expStopIndices.add(idx);
    });
  } else {
    [0, 5, 17, 27, 31, 45, 55, 65, 73, 94].forEach((i) => expStopIndices.add(i));
  }

  const MAJOR_EXTRA = new Set([10, 13, 21, 36, 50, 72]);
  const stations = kmlLine.stations.map((s, idx) => ({
    idx,
    name: s.name,
    km: Number((rawCum[idx] * scaleKm).toFixed(1)),
    major: expStopIndices.has(idx) || MAJOR_EXTRA.has(idx),
  }));

  const TYPES = {
    exp: { name: '急行（秩父行）', short: '急行', color: '#f5a900', width: 2.8 },
    loc: { name: '普通', short: '普通', color: '#1b7a40', width: 1.8 },
  };

  const SPEED_KMH = {
    exp: 82,
    loc: 48,
  };

  // 待避・長時間停車可能な主要駅
  const PASSING_STATIONS = new Set([5, 17, 27, 31, 45, 55, 65, 73]);

  function buildTrain(id, number, type, dir, startIdx, endIdx, depMin, nameOverride = '') {
    const step = dir === 'down' ? 1 : -1;
    const stopSet = type === 'loc' ? null : expStopIndices;
    const speed = SPEED_KMH[type];
    const points = [];
    let t = depMin;

    for (let idx = startIdx; dir === 'down' ? idx <= endIdx : idx >= endIdx; idx += step) {
      if (idx !== startIdx) {
        const prevIdx = idx - step;
        const distKm = Math.abs(stations[idx].km - stations[prevIdx].km);
        const runMin = Math.max(type === 'loc' ? 1.1 : 0.45, (distKm / speed) * 60);
        t += runMin;
      }
      const isEnd = idx === startIdx || idx === endIdx;
      const isStop = isEnd || !stopSet || stopSet.has(idx);
      let dwell = 0;
      if (isStop && !isEnd) {
        if (type === 'exp') dwell = PASSING_STATIONS.has(idx) ? 1.0 : 0.5;
        else dwell = PASSING_STATIONS.has(idx) ? 1.8 : 0.4;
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

  // 1. 時刻表（谷鉄横浜発・下り）の全列車を忠実に生成
  // 行先: exp -> 谷鉄秩父(94), mmy -> 武蔵村山(45), shi -> 新飯能(55), chi -> 谷鉄秩父(94), 無印loc -> 熊谷(73)
  const destMap = {
    mmy: { idx: 45, label: '武蔵村山' },
    shi: { idx: 55, label: '新飯能' },
    chi: { idx: 94, label: '谷鉄秩父' },
  };

  for (const row of omTimetable.rows) {
    const hour = row.h === 0 ? 24 : row.h;
    for (const depItem of row.d) {
      const min = Number(depItem.m);
      const depMin = hour * 60 + min;
      const type = depItem.t;

      let endIdx = 73;
      let destLabel = '熊谷';
      if (type === 'exp') {
        endIdx = 94;
        destLabel = '秩父';
      } else if (depItem.k && destMap[depItem.k]) {
        endIdx = destMap[depItem.k].idx;
        destLabel = destMap[depItem.k].label;
      }

      const kindLabel = type === 'exp' ? '急行' : '普通';
      const prefix = depMin === 4 * 60 + 23 ? '始発 ' : depMin >= 24 * 60 ? '終電 ' : '';
      const trainNo = `${type === 'exp' ? 3000 + seq : 1000 + seq}M`;
      trains.push(
        buildTrain(`OM-D${seq}`, trainNo, type, 'down', 0, endIdx, depMin, `${prefix}${kindLabel}（${destLabel}行）`)
      );

      // 2. 対になる上り列車（折り返し・横浜方面行き）を生成
      // 下り始発と同時刻帯は5時台〜23時台に収まるよう、始発・終電帯を調整
      const upStartIdx = endIdx;
      const upDepMin = hour === 4 ? 5 * 60 + 12 : hour >= 24 ? 22 * 60 + 48 : depMin + 6;
      const upNo = `${type === 'exp' ? 4000 + seq : 2000 + seq}M`;
      trains.push(
        buildTrain(`OM-U${seq}`, upNo, type, 'up', upStartIdx, 0, upDepMin, `${kindLabel}（谷鉄横浜行）`)
      );

      seq++;
    }
  }

  // 3. 谷鉄秩父(94) ⇔ 谷鉄熊谷(72) の区間普通列車（毎時1往復）
  for (let h = 5; h <= 22; h++) {
    const upDep = h * 60 + 5;
    const downDep = h * 60 + 10;
    trains.push(
      buildTrain(`OM-LC-U${h}`, `${5200 + h}M`, 'loc', 'up', 94, 72, upDep, '区間普通（谷鉄熊谷行）')
    );
    trains.push(
      buildTrain(`OM-LC-D${h}`, `${5100 + h}M`, 'loc', 'down', 72, 94, downDep, '区間普通（秩父行）')
    );
  }

  return { stations, types: TYPES, trains };
}
