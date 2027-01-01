export function buildTohokuDiagram(nationalLines) {
  const tonoLine = nationalLines.find((l) => l.id === 'tono');
  const kmlLine = nationalLines.find((l) => l.id === 'tohoku');
  if (!tonoLine) throw new Error('tono line not found');
  if (!kmlLine) throw new Error('tohoku line not found');

  // 東野線 (谷鉄東京・神田・秋葉原) + 東北ライン (谷鉄上野〜谷鉄黒磯) = 全48駅・164.2km
  const tonoPrefix = tonoLine.stations.slice(0, 3); // 0:谷鉄東京, 1:神田, 2:秋葉原
  const tohokuStations = kmlLine.stations.slice(0, 45); // 0:谷鉄上野 〜 44:谷鉄黒磯
  const combinedKml = [...tonoPrefix, ...tohokuStations];

  const tonoKm = 4.2;
  const tohokuKm = 160.0;
  const rawTohokuCum = [0];
  for (let i = 1; i < tohokuStations.length; i++) {
    const [lng1, lat1] = tohokuStations[i - 1].coordinates;
    const [lng2, lat2] = tohokuStations[i].coordinates;
    const d = Math.hypot((lng2 - lng1) * 91, (lat2 - lat1) * 111);
    rawTohokuCum.push(rawTohokuCum[i - 1] + Math.max(0.45, d));
  }
  const scaleTohokuKm = tohokuKm / rawTohokuCum[rawTohokuCum.length - 1];

  // インデックス +3 シフト: 0:谷鉄東京, 1:神田, 2:秋葉原, 3:谷鉄上野, ..., 18:谷鉄大宮, ..., 39:谷鉄宇都宮, ..., 47:谷鉄黒磯
  const MAJOR_SET = new Set([0, 2, 3, 8, 13, 18, 26, 28, 31, 34, 39, 47]);
  const stations = combinedKml.map((s, idx) => {
    let km = 0;
    if (idx < 3) {
      km = Number(((idx / 3) * tonoKm).toFixed(1));
    } else {
      km = Number((tonoKm + rawTohokuCum[idx - 3] * scaleTohokuKm).toFixed(1));
    }
    return {
      idx,
      name: s.name,
      km,
      major: MAJOR_SET.has(idx),
    };
  });

  const TYPES = {
    limited: { name: '特急みちのく', short: 'みちのく', color: '#e60012', width: 3.4 },
    exp: { name: '急行', short: '急行', color: '#f5a900', width: 2.5 },
    loc: { name: '各駅停車', short: '各停', color: '#1b7a40', width: 1.8 },
  };

  // 特急みちのく: 谷鉄東京(0) - 谷鉄上野(3) - 谷鉄大宮(18) - 谷鉄宇都宮(39) - 谷鉄黒磯(47)
  // 急行: 東野線各駅(0..3) + 新赤羽(8), 新浦和(13), 谷鉄大宮(18), 谷鉄久喜(26), 谷鉄古河(28), 谷鉄小山(31), 谷鉄小金井(34), 谷鉄宇都宮(39), 谷鉄黒磯(47)
  const STOPS = {
    limited: new Set([0, 3, 18, 39, 47]),
    exp: new Set([0, 1, 2, 3, 8, 13, 18, 26, 28, 31, 34, 39, 47]),
  };

  const SPEED_KMH = {
    limited: 155,
    exp: 92,
    loc: 54,
  };

  const PASSING_STATIONS = new Set([3, 8, 13, 18, 26, 31, 34, 39]);

  function buildTrain(id, number, type, dir, startIdx, endIdx, depMin, nameOverride = '', opts = {}) {
    const step = dir === 'down' ? 1 : -1;
    const stopSet = type === 'loc' ? null : STOPS[type];
    const speed = SPEED_KMH[type];
    const points = [];
    let t = depMin;

    for (let idx = startIdx; dir === 'down' ? idx <= endIdx : idx >= endIdx; idx += step) {
      if (idx !== startIdx) {
        const prevIdx = idx - step;
        const distKm = Math.abs(stations[idx].km - stations[prevIdx].km);
        const runMin = Math.max(type === 'loc' ? 1.1 : 0.6, (distKm / speed) * 60);
        t += runMin;
      }
      const isEnd = idx === startIdx || idx === endIdx;
      const isStop = isEnd || !stopSet || stopSet.has(idx);
      let dwell = 0;
      if (isStop && !isEnd) {
        if (type === 'limited') dwell = idx === 3 ? 2.0 : 1.2; // 谷鉄上野は2分停車
        else if (type === 'exp') dwell = PASSING_STATIONS.has(idx) ? 1.5 : 0.5;
        else dwell = PASSING_STATIONS.has(idx) ? 2.0 : 0.4;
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
      ...(opts.destOverride ? { destOverride: opts.destOverride } : {}),
      ...(opts.originOverride ? { originOverride: opts.originOverride } : {}),
    };
  }

  const trains = [];
  let seq = 1;

  // 0. 始発：4:40 谷鉄東京発（東野線直通）各駅停車（谷鉄小金井行）
  trains.push(buildTrain(`TH-${seq++}`, '101M', 'loc', 'down', 0, 34, 4 * 60 + 40, '始発 各駅停車（谷鉄小金井行）'));
  trains.push(buildTrain(`TH-${seq++}`, '102M', 'loc', 'up', 34, 0, 4 * 60 + 48, '始発 各駅停車（谷鉄東京行）'));

  // 1. 特急みちのく（6:00〜21:00 毎時1往復：東野線直通 谷鉄東京(0) ⇔ 谷鉄上野(3) ⇔ 谷鉄黒磯(47) 〜 盛岡方面直通）
  let ltdNo = 1;
  for (let h = 6; h <= 21; h++) {
    const dep = h * 60;
    trains.push(
      buildTrain(`TH-${seq++}`, `${1000 + ltdNo}M`, 'limited', 'down', 0, 47, dep, `特急みちのく${ltdNo}号（盛岡行）`, {
        destOverride: '盛岡',
      })
    );
    trains.push(
      buildTrain(`TH-${seq++}`, `${2000 + ltdNo + 1}M`, 'limited', 'up', 47, 0, dep + 12, `特急みちのく${ltdNo + 1}号（谷鉄東京行）`, {
        originOverride: '盛岡',
      })
    );
    ltdNo += 2;
  }

  // 2. 急行・各駅停車ダイヤ（5時〜23時：東野線谷鉄東京直通便と谷鉄上野始発便を混在）
  for (let h = 5; h <= 23; h++) {
    const isPeak = (h >= 7 && h <= 8) || (h >= 18 && h <= 19);
    const isShoulder = h === 6 || h === 9 || h === 17 || h === 20;

    if (isPeak) {
      // ラッシュ：5分間隔（毎時12本、うち半数が東野線経由・谷鉄東京発着）
      for (let k = 0; k < 12; k++) {
        const dep = h * 60 + k * 5;
        const isExp = k === 1 || k === 5 || k === 9;
        const tp = isExp ? 'exp' : 'loc';
        const throughTokyo = isExp || k % 2 === 0;
        const startIdx = throughTokyo ? 0 : 3;
        const upEndName = throughTokyo ? '谷鉄東京' : '谷鉄上野';

        let endIdx = 34;
        let dest = '谷鉄小金井';
        if (isExp) {
          endIdx = k === 1 ? 47 : 39;
          dest = endIdx === 47 ? '谷鉄黒磯' : '谷鉄宇都宮';
        } else if (k === 3 || k === 7) {
          endIdx = 39;
          dest = '谷鉄宇都宮';
        } else if (k % 4 === 0) {
          endIdx = 18;
          dest = '谷鉄大宮';
        }
        const kind = isExp ? '急行' : '各駅停車';
        trains.push(buildTrain(`TH-${seq++}`, `${3000 + seq}M`, tp, 'down', startIdx, endIdx, dep, `${kind}（${dest}行）`));
        trains.push(buildTrain(`TH-${seq++}`, `${4000 + seq}M`, tp, 'up', endIdx, startIdx, dep + 3, `${kind}（${upEndName}行）`));
      }
    } else if (isShoulder) {
      // 準ラッシュ：7〜8分間隔（毎時8本）
      const mins = [2, 10, 17, 25, 32, 40, 47, 55];
      mins.forEach((m, k) => {
        const dep = h * 60 + m;
        const isExp = k === 1 || k === 5;
        const tp = isExp ? 'exp' : 'loc';
        const throughTokyo = isExp || k % 2 === 0;
        const startIdx = throughTokyo ? 0 : 3;
        const upEndName = throughTokyo ? '谷鉄東京' : '谷鉄上野';

        let endIdx = 34;
        let dest = '谷鉄小金井';
        if (isExp) {
          endIdx = k === 1 ? 47 : 39;
          dest = endIdx === 47 ? '谷鉄黒磯' : '谷鉄宇都宮';
        } else if (k === 3) {
          endIdx = 39;
          dest = '谷鉄宇都宮';
        } else if (k === 0 || k === 4) {
          endIdx = 18;
          dest = '谷鉄大宮';
        }
        const kind = isExp ? '急行' : '各駅停車';
        trains.push(buildTrain(`TH-${seq++}`, `${3000 + seq}M`, tp, 'down', startIdx, endIdx, dep, `${kind}（${dest}行）`));
        trains.push(buildTrain(`TH-${seq++}`, `${4000 + seq}M`, tp, 'up', endIdx, startIdx, dep + 4, `${kind}（${upEndName}行）`));
      });
    } else if (h >= 10 && h <= 16) {
      // 日中：10分間隔（毎時6本）
      for (let k = 0; k < 6; k++) {
        const dep = h * 60 + k * 10 + 2;
        const isExp = k === 1 || k === 4;
        const tp = isExp ? 'exp' : 'loc';
        const throughTokyo = isExp || k === 0 || k === 3;
        const startIdx = throughTokyo ? 0 : 3;
        const upEndName = throughTokyo ? '谷鉄東京' : '谷鉄上野';

        let endIdx = 34;
        let dest = '谷鉄小金井';
        if (isExp) {
          endIdx = k === 1 ? 47 : 39;
          dest = endIdx === 47 ? '谷鉄黒磯' : '谷鉄宇都宮';
        } else if (k === 2) {
          endIdx = 39;
          dest = '谷鉄宇都宮';
        }
        const kind = isExp ? '急行' : '各駅停車';
        trains.push(buildTrain(`TH-${seq++}`, `${3000 + seq}M`, tp, 'down', startIdx, endIdx, dep, `${kind}（${dest}行）`));
        trains.push(buildTrain(`TH-${seq++}`, `${4000 + seq}M`, tp, 'up', endIdx, startIdx, dep + 5, `${kind}（${upEndName}行）`));
      }
    } else {
      // 早朝5時台・夜間21〜23時台：15分間隔（毎時4本）
      for (let k = 0; k < 4; k++) {
        const dep = h * 60 + k * 15 + 5;
        const isExp = k === 1 && h <= 22;
        const tp = isExp ? 'exp' : 'loc';
        const throughTokyo = isExp || k === 0;
        const startIdx = throughTokyo ? 0 : 3;
        const upEndName = throughTokyo ? '谷鉄東京' : '谷鉄上野';

        const endIdx = isExp ? 39 : h === 23 && k >= 2 ? 18 : 34;
        const dest = endIdx === 39 ? '谷鉄宇都宮' : endIdx === 34 ? '谷鉄小金井' : '谷鉄大宮';
        const kind = isExp ? '急行' : '各駅停車';
        trains.push(buildTrain(`TH-${seq++}`, `${3000 + seq}M`, tp, 'down', startIdx, endIdx, dep, `${kind}（${dest}行）`));
        if (h <= 22 || k <= 1) {
          trains.push(buildTrain(`TH-${seq++}`, `${4000 + seq}M`, tp, 'up', endIdx, startIdx, dep + 4, `${kind}（${upEndName}行）`));
        }
      }
    }

    // 3. 宇都宮(39) ⇔ 谷鉄黒磯(47) 区間普通列車（毎時1往復）
    if (h >= 6 && h <= 22) {
      trains.push(buildTrain(`TH-${seq++}`, `${5100 + h}M`, 'loc', 'down', 39, 47, h * 60 + 38, '区間普通（谷鉄黒磯行）'));
      trains.push(buildTrain(`TH-${seq++}`, `${5200 + h}M`, 'loc', 'up', 47, 39, h * 60 + 25, '区間普通（谷鉄宇都宮行）'));
    }
  }

  // 終電：24:05 谷鉄東京発（東野線直通）各駅停車（谷鉄大宮行）
  trains.push(buildTrain(`TH-${seq++}`, '991M', 'loc', 'down', 0, 18, 24 * 60 + 5, '終電 各駅停車（谷鉄大宮行）'));

  return { stations, types: TYPES, trains };
}
