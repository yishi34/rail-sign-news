export function buildTohokuDiagram(nationalLines) {
  const kmlLine = nationalLines.find((l) => l.id === 'tohoku');
  if (!kmlLine) throw new Error('tohoku line not found');

  // 0: 谷鉄上野 〜 44: 谷鉄黒磯（45駅）
  const kmlStations = kmlLine.stations.slice(0, 45);
  const totalKm = 160.0;
  const rawCum = [0];
  for (let i = 1; i < kmlStations.length; i++) {
    const [lng1, lat1] = kmlStations[i - 1].coordinates;
    const [lng2, lat2] = kmlStations[i].coordinates;
    const d = Math.hypot((lng2 - lng1) * 91, (lat2 - lat1) * 111);
    rawCum.push(rawCum[i - 1] + Math.max(0.45, d));
  }
  const scaleKm = totalKm / rawCum[rawCum.length - 1];

  const MAJOR_SET = new Set([0, 5, 10, 15, 23, 25, 28, 31, 36, 44]);
  const stations = kmlStations.map((s, idx) => ({
    idx,
    name: s.name,
    km: Number((rawCum[idx] * scaleKm).toFixed(1)),
    major: MAJOR_SET.has(idx),
  }));

  const TYPES = {
    limited: { name: '特急みちのく', short: 'みちのく', color: '#e60012', width: 3.4 },
    exp: { name: '急行', short: '急行', color: '#f5a900', width: 2.5 },
    loc: { name: '各駅停車', short: '各停', color: '#1b7a40', width: 1.8 },
  };

  const STOPS = {
    limited: new Set([0, 15, 36, 44]),
    exp: new Set([0, 5, 10, 15, 23, 25, 28, 31, 36, 44]),
  };

  const SPEED_KMH = {
    limited: 155,
    exp: 92,
    loc: 54,
  };

  const PASSING_STATIONS = new Set([5, 10, 15, 23, 28, 31, 36]);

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
        const runMin = Math.max(type === 'loc' ? 1.1 : 0.45, (distKm / speed) * 60);
        t += runMin;
      }
      const isEnd = idx === startIdx || idx === endIdx;
      const isStop = isEnd || !stopSet || stopSet.has(idx);
      let dwell = 0;
      if (isStop && !isEnd) {
        if (type === 'limited') dwell = 1.2;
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
    };
  }

  const trains = [];
  let seq = 1;

  // 0. 始発：4:40 谷鉄上野発 各駅停車（谷鉄小金井行）
  trains.push(buildTrain(`TH-${seq++}`, '101M', 'loc', 'down', 0, 31, 4 * 60 + 40, '始発 各駅停車（谷鉄小金井行）'));
  trains.push(buildTrain(`TH-${seq++}`, '102M', 'loc', 'up', 31, 0, 4 * 60 + 48, '始発 各駅停車（谷鉄上野行）'));

  // 1. 特急みちのく（6:00〜21:00 毎時1往復：谷鉄上野 ⇔ 谷鉄黒磯）
  let ltdNo = 1;
  for (let h = 6; h <= 21; h++) {
    const dep = h * 60;
    trains.push(buildTrain(`TH-${seq++}`, `${1000 + ltdNo}M`, 'limited', 'down', 0, 44, dep, `特急みちのく${ltdNo}号`));
    trains.push(buildTrain(`TH-${seq++}`, `${2000 + ltdNo + 1}M`, 'limited', 'up', 44, 0, dep + 12, `特急みちのく${ltdNo + 1}号`));
    ltdNo += 2;
  }

  // 2. 急行・各駅停車ダイヤ（5時〜23時）
  for (let h = 5; h <= 23; h++) {
    const isPeak = (h >= 7 && h <= 8) || (h >= 18 && h <= 19);
    const isShoulder = h === 6 || h === 9 || h === 17 || h === 20;

    if (isPeak) {
      // ラッシュ：5分間隔（毎時12本）
      for (let k = 0; k < 12; k++) {
        const dep = h * 60 + k * 5;
        const isExp = k === 1 || k === 5 || k === 9;
        const tp = isExp ? 'exp' : 'loc';
        let endIdx = 31;
        let dest = '谷鉄小金井';
        if (isExp) {
          endIdx = k === 1 ? 44 : 36;
          dest = endIdx === 44 ? '谷鉄黒磯' : '谷鉄宇都宮';
        } else if (k === 3 || k === 7) {
          endIdx = 36;
          dest = '谷鉄宇都宮';
        } else if (k % 4 === 0) {
          endIdx = 15;
          dest = '谷鉄大宮';
        }
        const kind = isExp ? '急行' : '各駅停車';
        trains.push(buildTrain(`TH-${seq++}`, `${3000 + seq}M`, tp, 'down', 0, endIdx, dep, `${kind}（${dest}行）`));
        trains.push(buildTrain(`TH-${seq++}`, `${4000 + seq}M`, tp, 'up', endIdx, 0, dep + 3, `${kind}（谷鉄上野行）`));
      }
    } else if (isShoulder) {
      // 準ラッシュ：7〜8分間隔（毎時8本）
      const mins = [2, 10, 17, 25, 32, 40, 47, 55];
      mins.forEach((m, k) => {
        const dep = h * 60 + m;
        const isExp = k === 1 || k === 5;
        const tp = isExp ? 'exp' : 'loc';
        let endIdx = 31;
        let dest = '谷鉄小金井';
        if (isExp) {
          endIdx = k === 1 ? 44 : 36;
          dest = endIdx === 44 ? '谷鉄黒磯' : '谷鉄宇都宮';
        } else if (k === 3) {
          endIdx = 36;
          dest = '谷鉄宇都宮';
        } else if (k === 0 || k === 4) {
          endIdx = 15;
          dest = '谷鉄大宮';
        }
        const kind = isExp ? '急行' : '各駅停車';
        trains.push(buildTrain(`TH-${seq++}`, `${3000 + seq}M`, tp, 'down', 0, endIdx, dep, `${kind}（${dest}行）`));
        trains.push(buildTrain(`TH-${seq++}`, `${4000 + seq}M`, tp, 'up', endIdx, 0, dep + 4, `${kind}（谷鉄上野行）`));
      });
    } else if (h >= 10 && h <= 16) {
      // 日中：10分間隔（毎時6本）
      for (let k = 0; k < 6; k++) {
        const dep = h * 60 + k * 10 + 2;
        const isExp = k === 1 || k === 4;
        const tp = isExp ? 'exp' : 'loc';
        let endIdx = 31;
        let dest = '谷鉄小金井';
        if (isExp) {
          endIdx = k === 1 ? 44 : 36;
          dest = endIdx === 44 ? '谷鉄黒磯' : '谷鉄宇都宮';
        } else if (k === 2) {
          endIdx = 36;
          dest = '谷鉄宇都宮';
        }
        const kind = isExp ? '急行' : '各駅停車';
        trains.push(buildTrain(`TH-${seq++}`, `${3000 + seq}M`, tp, 'down', 0, endIdx, dep, `${kind}（${dest}行）`));
        trains.push(buildTrain(`TH-${seq++}`, `${4000 + seq}M`, tp, 'up', endIdx, 0, dep + 5, `${kind}（谷鉄上野行）`));
      }
    } else {
      // 早朝5時台・夜間21〜23時台：15分間隔（毎時4本）
      for (let k = 0; k < 4; k++) {
        const dep = h * 60 + k * 15 + 5;
        const isExp = k === 1 && h <= 22;
        const tp = isExp ? 'exp' : 'loc';
        const endIdx = isExp ? 36 : h === 23 && k >= 2 ? 15 : 31;
        const dest = endIdx === 36 ? '谷鉄宇都宮' : endIdx === 31 ? '谷鉄小金井' : '谷鉄大宮';
        const kind = isExp ? '急行' : '各駅停車';
        trains.push(buildTrain(`TH-${seq++}`, `${3000 + seq}M`, tp, 'down', 0, endIdx, dep, `${kind}（${dest}行）`));
        if (h <= 22 || k <= 1) {
          trains.push(buildTrain(`TH-${seq++}`, `${4000 + seq}M`, tp, 'up', endIdx, 0, dep + 4, `${kind}（谷鉄上野行）`));
        }
      }
    }

    // 3. 宇都宮(36) ⇔ 谷鉄黒磯(44) 区間普通列車（毎時1往復）
    if (h >= 6 && h <= 22) {
      trains.push(buildTrain(`TH-${seq++}`, `${5100 + h}M`, 'loc', 'down', 36, 44, h * 60 + 38, '区間普通（谷鉄黒磯行）'));
      trains.push(buildTrain(`TH-${seq++}`, `${5200 + h}M`, 'loc', 'up', 44, 36, h * 60 + 25, '区間普通（谷鉄宇都宮行）'));
    }
  }

  // 終電：24:05 谷鉄上野発 各駅停車（谷鉄大宮行）
  trains.push(buildTrain(`TH-${seq++}`, '991M', 'loc', 'down', 0, 15, 24 * 60 + 5, '終電 各駅停車（谷鉄大宮行）'));

  return { stations, types: TYPES, trains };
}
