export function buildMatsusatoDiagram(nationalLines) {
  const kmlLine = nationalLines.find((l) => l.id === 'matsusato');
  if (!kmlLine) throw new Error('matsusato line not found');

  const totalKm = 167.5;
  const rawCum = [0];
  for (let i = 1; i < kmlLine.stations.length; i++) {
    const [lng1, lat1] = kmlLine.stations[i - 1].coordinates;
    const [lng2, lat2] = kmlLine.stations[i].coordinates;
    const d = Math.hypot((lng2 - lng1) * 91, (lat2 - lat1) * 111);
    rawCum.push(rawCum[i - 1] + Math.max(0.45, d));
  }
  const scaleKm = totalKm / rawCum[rawCum.length - 1];

  const MAJOR_SET = new Set([0, 2, 3, 8, 20, 30, 42, 55, 67, 78, 87]);
  const NAME_FIX = {
    23: '新つくし野',
    26: '新布施',
  };

  const stations = kmlLine.stations.map((s, idx) => ({
    idx,
    name: NAME_FIX[idx] || s.name,
    km: Number((rawCum[idx] * scaleKm).toFixed(1)),
    major: MAJOR_SET.has(idx),
  }));

  const TYPES = {
    loc: { name: '各駅停車', short: '各停', color: '#1b7a40', width: 1.8 },
  };

  const SPEED_KMH = 50;
  const HUB_STATIONS = new Set([8, 20, 30, 42, 55, 67, 78]);

  function buildTrain(id, number, dir, startIdx, endIdx, depMin, nameOverride = '') {
    const step = dir === 'down' ? 1 : -1;
    const points = [];
    let t = depMin;

    for (let idx = startIdx; dir === 'down' ? idx <= endIdx : idx >= endIdx; idx += step) {
      if (idx !== startIdx) {
        const prevIdx = idx - step;
        const distKm = Math.abs(stations[idx].km - stations[prevIdx].km);
        const runMin = Math.max(1.1, (distKm / SPEED_KMH) * 60);
        t += runMin;
      }
      const isEnd = idx === startIdx || idx === endIdx;
      const dwell = isEnd ? 0 : HUB_STATIONS.has(idx) ? 1.5 : 0.4;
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

  // 0. 始発列車：4:45 谷鉄上野発 各駅停車（谷鉄取手行）
  trains.push(buildTrain(`MS-${seq++}`, '101M', 'down', 0, 30, 4 * 60 + 45, '始発 各駅停車（谷鉄取手行）'));
  trains.push(buildTrain(`MS-${seq++}`, '102M', 'up', 30, 0, 4 * 60 + 50, '始発 各駅停車（谷鉄上野行）'));

  // 1. 都市部〜取手・水戸・城里中央 運行ダイヤ（5時〜24時）
  for (let h = 5; h <= 23; h++) {
    const isPeak = (h >= 7 && h <= 8) || (h >= 18 && h <= 19);
    const isShoulder = h === 6 || h === 9 || h === 17 || h === 20;

    if (isPeak) {
      // ラッシュ時：5分間隔（毎時12本）
      for (let k = 0; k < 12; k++) {
        const dep = h * 60 + k * 5;
        let endIdx = 30;
        let dest = '谷鉄取手';
        if (k === 0) {
          endIdx = h % 2 === 1 ? 87 : 78;
          dest = endIdx === 87 ? '城里中央' : '谷鉄水戸';
        } else if (k === 6) {
          endIdx = 78;
          dest = '谷鉄水戸';
        } else if (k % 3 === 1) {
          endIdx = 20;
          dest = '谷鉄我孫子';
        } else if (k % 6 === 5) {
          endIdx = 8;
          dest = '谷鉄松戸';
        }
        trains.push(buildTrain(`MS-${seq++}`, `${1000 + seq}M`, 'down', 0, endIdx, dep, `各駅停車（${dest}行）`));
        trains.push(buildTrain(`MS-${seq++}`, `${2000 + seq}M`, 'up', endIdx, 0, dep + 3, '各駅停車（谷鉄上野行）'));
      }
    } else if (isShoulder) {
      // 準ラッシュ：7〜8分間隔（毎時8本）
      const mins = [0, 8, 15, 23, 30, 38, 45, 53];
      mins.forEach((m, k) => {
        const dep = h * 60 + m;
        let endIdx = 30;
        let dest = '谷鉄取手';
        if (k === 0) {
          endIdx = h % 2 === 0 ? 87 : 78;
          dest = endIdx === 87 ? '城里中央' : '谷鉄水戸';
        } else if (k === 4) {
          endIdx = 55;
          dest = '谷鉄潮来';
        } else if (k % 2 === 1) {
          endIdx = 20;
          dest = '谷鉄我孫子';
        }
        trains.push(buildTrain(`MS-${seq++}`, `${1000 + seq}M`, 'down', 0, endIdx, dep, `各駅停車（${dest}行）`));
        trains.push(buildTrain(`MS-${seq++}`, `${2000 + seq}M`, 'up', endIdx, 0, dep + 4, '各駅停車（谷鉄上野行）'));
      });
    } else if (h >= 10 && h <= 16) {
      // 日中：10分間隔（毎時6本）
      for (let k = 0; k < 6; k++) {
        const dep = h * 60 + k * 10;
        let endIdx = 30;
        let dest = '谷鉄取手';
        if (k === 0) {
          endIdx = h % 2 === 0 ? 87 : 78;
          dest = endIdx === 87 ? '城里中央' : '谷鉄水戸';
        } else if (k === 3) {
          endIdx = 20;
          dest = '谷鉄我孫子';
        }
        trains.push(buildTrain(`MS-${seq++}`, `${1000 + seq}M`, 'down', 0, endIdx, dep, `各駅停車（${dest}行）`));
        trains.push(buildTrain(`MS-${seq++}`, `${2000 + seq}M`, 'up', endIdx, 0, dep + 5, '各駅停車（谷鉄上野行）'));
      }
    } else {
      // 早朝5時台・深夜21〜23時台：15分間隔（毎時4本）
      for (let k = 0; k < 4; k++) {
        const dep = h * 60 + k * 15;
        let endIdx = h === 23 && k >= 2 ? 8 : k === 0 && h <= 21 ? 78 : k % 2 === 1 ? 20 : 30;
        const dest = endIdx === 78 ? '谷鉄水戸' : endIdx === 30 ? '谷鉄取手' : endIdx === 20 ? '谷鉄我孫子' : '谷鉄松戸';
        trains.push(buildTrain(`MS-${seq++}`, `${1000 + seq}M`, 'down', 0, endIdx, dep, `各駅停車（${dest}行）`));
        if (h <= 22 || k <= 1) {
          trains.push(buildTrain(`MS-${seq++}`, `${2000 + seq}M`, 'up', endIdx, 0, dep + 4, '各駅停車（谷鉄上野行）'));
        }
      }
    }

    // 2. 茨城ローカル区間補完（谷鉄取手 30 ⇔ 谷鉄水戸 78 / 城里中央 87）毎時1往復
    if (h >= 6 && h <= 21) {
      const endLocal = h % 2 === 0 ? 78 : 87;
      const destLocal = endLocal === 87 ? '城里中央' : '谷鉄水戸';
      trains.push(
        buildTrain(`MS-${seq++}`, `${5100 + h}M`, 'down', 30, endLocal, h * 60 + 35, `区間各停（${destLocal}行）`)
      );
      trains.push(
        buildTrain(`MS-${seq++}`, `${5200 + h}M`, 'up', endLocal, 30, h * 60 + 28, '区間各停（谷鉄取手行）')
      );
    }
  }

  // 終電：24:10 谷鉄上野発 各駅停車（谷鉄松戸行）
  trains.push(buildTrain(`MS-${seq++}`, '991M', 'down', 0, 8, 24 * 60 + 10, '終電 各駅停車（谷鉄松戸行）'));

  return { stations, types: TYPES, trains };
}
