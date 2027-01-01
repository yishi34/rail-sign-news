'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, SlidersHorizontal, X } from 'lucide-react';
import styles from './diagram.module.css';

const LINE_CONFIGS = {
  tokai: {
    id: 'tokai',
    badge: 'YH 東海',
    badgeBg: '#df6721',
    title: '東海ライン本線 ダイヤグラム',
    ariaLabel: '東海ライン本線 ダイヤグラム',
    defaultRange: [0, 93],
    defaultTimeRange: [390, 570],
    defaultPxMin: 10.5,
    defaultPxStation: 26,
    dirDown: '下り（大阪梅田方面）',
    dirUp: '上り（東京方面）',
    regionTabs: [
      { label: '関東（東京〜熱海）', range: [0, 93], pxStation: 26 },
      { label: '東海（熱海〜名古屋）', range: [93, 214], pxStation: 26 },
      { label: '関西（名古屋〜大阪梅田）', range: [214, 277], pxStation: 26 },
      { label: '全線585km', range: [0, 277], pxStation: 15 },
    ],
    timeTabs: [
      { label: '全日 4:30〜24:30', range: [270, 1470], pxMin: 3.5 },
      { label: '朝 6:30〜9:30', range: [390, 570], pxMin: 10.5 },
      { label: '昼 10:00〜15:00', range: [600, 900], pxMin: 6.5 },
      { label: '夕 17:00〜21:00', range: [1020, 1260], pxMin: 10.5 },
    ],
    typeOptions: [
      { value: 'all', label: '全種別（特急〜普通）' },
      { value: 'express', label: '優等列車のみ' },
      { value: 'izumi', label: '特急いずみのみ' },
    ],
  },
  okumusashi: {
    id: 'okumusashi',
    badge: 'OM 奥武蔵',
    badgeBg: '#1b7a40',
    title: '奥武蔵線 ダイヤグラム',
    ariaLabel: '奥武蔵線 ダイヤグラム',
    defaultRange: [0, 94],
    defaultTimeRange: [260, 1470],
    defaultPxMin: 3.5,
    defaultPxStation: 20,
    dirDown: '下り（秩父・熊谷方面）',
    dirUp: '上り（谷鉄横浜方面）',
    regionTabs: [
      { label: '全線153.6km（横浜〜秩父）', range: [0, 94], pxStation: 20 },
      { label: '都市部（横浜〜武蔵村山）', range: [0, 45], pxStation: 26 },
      { label: '郊外・山岳（武蔵村山〜秩父）', range: [45, 94], pxStation: 26 },
    ],
    timeTabs: [
      { label: '全日 4:20〜24:30', range: [260, 1470], pxMin: 3.5 },
      { label: '朝 6:30〜9:30', range: [390, 570], pxMin: 10.5 },
      { label: '昼 10:00〜15:00', range: [600, 900], pxMin: 6.5 },
      { label: '夕 17:00〜21:00', range: [1020, 1260], pxMin: 10.5 },
    ],
    typeOptions: [
      { value: 'all', label: '全種別（急行・普通）' },
      { value: 'express', label: '急行のみ' },
    ],
  },
  matsusato: {
    id: 'matsusato',
    badge: 'MS 松里',
    badgeBg: '#2e4a8f',
    title: '松里線 ダイヤグラム',
    ariaLabel: '松里線 ダイヤグラム',
    defaultRange: [0, 87],
    defaultTimeRange: [390, 570],
    defaultPxMin: 10.5,
    defaultPxStation: 20,
    dirDown: '下り（水戸・城里中央方面）',
    dirUp: '上り（谷鉄上野方面）',
    regionTabs: [
      { label: '全線167.5km（上野〜城里中央）', range: [0, 87], pxStation: 20 },
      { label: '都市部（上野〜谷鉄取手）', range: [0, 30], pxStation: 28 },
      { label: '茨城（取手〜水戸〜城里中央）', range: [30, 87], pxStation: 24 },
    ],
    timeTabs: [
      { label: '全日 4:40〜24:30', range: [280, 1470], pxMin: 3.5 },
      { label: '朝 6:30〜9:30', range: [390, 570], pxMin: 10.5 },
      { label: '昼 10:00〜15:00', range: [600, 900], pxMin: 6.5 },
      { label: '夕 17:00〜21:00', range: [1020, 1260], pxMin: 10.5 },
    ],
    typeOptions: [
      { value: 'all', label: '全種別（急行・各駅停車）' },
      { value: 'express', label: '急行のみ' },
    ],
  },
  hinotama: {
    id: 'hinotama',
    badge: 'HT 檜多摩',
    badgeBg: '#0b8a8f',
    title: '檜多摩線 ダイヤグラム',
    ariaLabel: '檜多摩線 ダイヤグラム',
    defaultRange: [0, 15],
    defaultTimeRange: [300, 1470],
    defaultPxMin: 3.5,
    defaultPxStation: 34,
    dirDown: '下り（五日市・神宮寺方面）',
    dirUp: '上り（谷鉄八王子方面）',
    regionTabs: [
      { label: '全線29.3km（八王子〜神宮寺）', range: [0, 15], pxStation: 34 },
      { label: '市街区間（八王子〜五日市）', range: [0, 9], pxStation: 40 },
      { label: '山間区間（五日市〜神宮寺）', range: [9, 15], pxStation: 44 },
    ],
    timeTabs: [
      { label: '全日 5:00〜24:30', range: [300, 1470], pxMin: 3.5 },
      { label: '朝 6:30〜9:30', range: [390, 570], pxMin: 10.5 },
      { label: '昼 10:00〜15:00', range: [600, 900], pxMin: 6.5 },
      { label: '夕 17:00〜21:00', range: [1020, 1260], pxMin: 10.5 },
    ],
    typeOptions: [{ value: 'all', label: '全列車（各駅停車）' }],
  },
  tohoku: {
    id: 'tohoku',
    badge: 'TN・TH 東野・東北',
    badgeBg: '#2468b4',
    title: '東野線・東北ライン（〜黒磯） ダイヤグラム',
    ariaLabel: '東野線・東北ライン ダイヤグラム',
    defaultRange: [0, 47],
    defaultTimeRange: [390, 570],
    defaultPxMin: 10.5,
    defaultPxStation: 24,
    dirDown: '下り（上野・宇都宮・黒磯方面）',
    dirUp: '上り（谷鉄上野・谷鉄東京方面）',
    regionTabs: [
      { label: '全線164.2km（東京〜黒磯）', range: [0, 47], pxStation: 24 },
      { label: '都市部（東京〜上野〜大宮）', range: [0, 18], pxStation: 34 },
      { label: '北関東（大宮〜黒磯）', range: [18, 47], pxStation: 26 },
    ],
    timeTabs: [
      { label: '全日 4:30〜24:30', range: [270, 1470], pxMin: 3.5 },
      { label: '朝 6:30〜9:30', range: [390, 570], pxMin: 10.5 },
      { label: '昼 10:00〜15:00', range: [600, 900], pxMin: 6.5 },
      { label: '夕 17:00〜21:00', range: [1020, 1260], pxMin: 10.5 },
    ],
    typeOptions: [
      { value: 'all', label: '全種別（特急・急行・各停）' },
      { value: 'express', label: '優等列車のみ' },
      { value: 'limited', label: '特急みちのくのみ' },
    ],
  },
};

function fmtMin(m) {
  const tot = Math.round(m);
  return `${Math.floor(tot / 60)}:${String(tot % 60).padStart(2, '0')}`;
}

export default function TokaiDiagramClient({ diagram, diagrams, initialLine = 'tokai' }) {
  const allDiagrams = diagrams || { tokai: diagram };
  const [lineId, setLineId] = useState(allDiagrams[initialLine] ? initialLine : 'tokai');
  const cfg = LINE_CONFIGS[lineId] || LINE_CONFIGS.tokai;
  const activeDiagram = allDiagrams[lineId] || diagram;
  const { stations, types, trains } = activeDiagram;

  const [range, setRange] = useState(cfg.defaultRange);
  const [timeRange, setTimeRange] = useState(cfg.defaultTimeRange);
  const [pxPerMin, setPxPerMin] = useState(cfg.defaultPxMin);
  const [pxPerStation, setPxPerStation] = useState(cfg.defaultPxStation);
  const [dirFilter, setDirFilter] = useState('both');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);

  const switchLine = (nextId) => {
    if (nextId === lineId || !allDiagrams[nextId]) return;
    const nextCfg = LINE_CONFIGS[nextId];
    setLineId(nextId);
    setRange(nextCfg.defaultRange);
    setTimeRange(nextCfg.defaultTimeRange);
    setPxPerMin(nextCfg.defaultPxMin);
    setPxPerStation(nextCfg.defaultPxStation);
    setDirFilter('both');
    setTypeFilter('all');
    setSelectedId(null);
  };

  useEffect(() => {
    const update = () => {
      const mobile = window.innerWidth <= 760;
      setIsMobile(mobile);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const STATION_W = isMobile ? 142 : 230;
  const HEADER_H = isMobile ? 32 : 38;

  const [s0, s1] = range;
  const [t0, t1] = timeRange;

  const subStations = useMemo(() => stations.slice(s0, s1 + 1), [stations, s0, s1]);
  const chartW = Math.round((t1 - t0) * pxPerMin) + 30;
  const chartH = Math.round((subStations.length - 1) * pxPerStation + 32);

  const yOf = (idx) => 16 + (idx - s0) * pxPerStation;
  const xOf = (min) => 10 + (min - t0) * pxPerMin;

  const timeLines = useMemo(() => {
    const arr = [];
    const step = pxPerMin >= 7.5 ? 1 : pxPerMin >= 3.8 ? 5 : pxPerMin >= 2.0 ? 10 : pxPerMin >= 1.1 ? 30 : 60;
    const startGrid = Math.ceil(t0 / step) * step;
    for (let m = startGrid; m <= t1; m += step) {
      const isHour = m % 60 === 0;
      const isHalf = m % 30 === 0;
      const isTen = m % 10 === 0;
      const isFive = m % 5 === 0;
      arr.push({ m, x: xOf(m), isHour, isHalf, isTen, isFive });
    }
    return arr;
  }, [t0, t1, pxPerMin]);

  const visibleTrains = useMemo(
    () =>
      trains.filter((tr) => {
        if (dirFilter !== 'both' && tr.dir !== dirFilter) return false;
        if (typeFilter === 'izumi' && !tr.type.startsWith('izumi')) return false;
        if (typeFilter === 'limited' && tr.type !== 'limited') return false;
        if (typeFilter === 'express' && tr.type === 'loc') return false;
        const minIdx = Math.min(tr.pts[0][0], tr.pts[tr.pts.length - 1][0]);
        const maxIdx = Math.max(tr.pts[0][0], tr.pts[tr.pts.length - 1][0]);
        if (maxIdx <= s0 || minIdx >= s1) return false;
        const minT = tr.pts[0][2];
        const maxT = tr.pts[tr.pts.length - 1][1];
        return maxT >= t0 && minT <= t1;
      }),
    [trains, dirFilter, typeFilter, s0, s1, t0, t1]
  );

  const selectedTrain = useMemo(
    () => (selectedId ? trains.find((t) => t.id === selectedId) : null),
    [trains, selectedId]
  );

  return (
    <div className={styles.app}>
      <div className={styles.toolbar}>
        <div className={styles.topRow}>
          <Link href="/yanaka" className={styles.backLink} title="谷中日本鉄道トップへ" aria-label="谷中日本鉄道トップへ">
            <ArrowLeft size={18} />
          </Link>
          <div className={styles.brand}>
            <span className={styles.badge} style={{ background: cfg.badgeBg }}>
              {cfg.badge}
            </span>
            <div className={styles.title}>
              <strong>{cfg.title}</strong>
              <span>
                {subStations[0].name}〜{subStations[subStations.length - 1].name}（{visibleTrains.length}本）
              </span>
            </div>
          </div>
          <button
            type="button"
            className={styles.mobileToggle}
            aria-expanded={controlsOpen}
            onClick={() => setControlsOpen((v) => !v)}
          >
            <SlidersHorizontal size={14} />
            <span>{controlsOpen ? '閉じる' : '路線・区間'}</span>
          </button>
        </div>

        <div className={`${styles.controlsBar} ${controlsOpen ? styles.open : ''}`}>
          {Object.keys(allDiagrams).length > 1 && (
            <div className={styles.segGroup} role="group" aria-label="路線切替">
              {Object.values(LINE_CONFIGS).map((lc) =>
                allDiagrams[lc.id] ? (
                  <button
                    key={lc.id}
                    type="button"
                    className={`${styles.segBtn} ${lineId === lc.id ? styles.active : ''}`}
                    onClick={() => switchLine(lc.id)}
                  >
                    {lc.badge}
                  </button>
                ) : null
              )}
            </div>
          )}

          <div className={styles.segGroup} role="group" aria-label="表示区間">
            {cfg.regionTabs.map((tab) => {
              const active = range[0] === tab.range[0] && range[1] === tab.range[1];
              return (
                <button
                  key={tab.label}
                  type="button"
                  className={`${styles.segBtn} ${active ? styles.active : ''}`}
                  onClick={() => {
                    setRange(tab.range);
                    setPxPerStation(tab.pxStation ?? 26);
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className={styles.segGroup} role="group" aria-label="時間帯">
            {cfg.timeTabs.map((tab) => {
              const active = timeRange[0] === tab.range[0] && timeRange[1] === tab.range[1];
              return (
                <button
                  key={tab.label}
                  type="button"
                  className={`${styles.segBtn} ${active ? styles.active : ''}`}
                  onClick={() => {
                    setTimeRange(tab.range);
                    setPxPerMin(tab.pxMin);
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className={styles.filters}>
            <select aria-label="上下線" value={dirFilter} onChange={(e) => setDirFilter(e.target.value)}>
              <option value="both">下り・上り両方</option>
              <option value="down">{cfg.dirDown}</option>
              <option value="up">{cfg.dirUp}</option>
            </select>
            <select aria-label="種別" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              {cfg.typeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className={styles.legendStrip}>
        {Object.entries(types).map(([k, t]) => (
          <span className={styles.legendItem} key={k}>
            <i style={{ background: t.color, height: Math.max(2.5, t.width) }} />
            <span>{t.name}</span>
          </span>
        ))}
      </div>

      <div className={styles.main}>
        <div className={styles.scroller}>
          <div
            className={styles.gridWrap}
            style={{
              gridTemplateColumns: `${STATION_W}px auto`,
              gridTemplateRows: `${HEADER_H}px auto`,
            }}
          >
            <div className={styles.corner}>
              <span>駅名</span>
              {!isMobile && <span>営業キロ</span>}
            </div>

            <svg className={styles.timeHeader} width={chartW} height={HEADER_H}>
              {timeLines
                .filter((tl) => tl.isHour || (tl.isHalf && pxPerMin >= 4.0) || (tl.isTen && pxPerMin >= 11.5))
                .map((tl) => (
                  <text
                    key={tl.m}
                    x={tl.x}
                    y={isMobile ? 20 : 24}
                    textAnchor="middle"
                    fontSize={tl.isHour ? (isMobile ? 12.5 : 14) : isMobile ? 10.5 : 11.5}
                    fontWeight={tl.isHour ? 800 : 600}
                    fill={tl.isHour ? '#132a20' : '#4a6558'}
                  >
                    {fmtMin(tl.m)}
                  </text>
                ))}
            </svg>

            <svg className={styles.stationCol} width={STATION_W} height={chartH}>
              {subStations.map((st) => {
                const y = yOf(st.idx);
                return (
                  <g key={st.idx}>
                    <line
                      x1={0}
                      y1={y}
                      x2={STATION_W}
                      y2={y}
                      stroke={st.major ? '#82a795' : '#eef4f1'}
                      strokeWidth={st.major ? 1.2 : 0.7}
                    />
                    {(st.major || pxPerStation >= 15) && (
                      <>
                        <text
                          x={isMobile ? 8 : 12}
                          y={y + 4.5}
                          fontSize={st.major ? (isMobile ? 12.5 : 14) : isMobile ? 11 : 12}
                          fontWeight={st.major ? 800 : 600}
                          fill={st.major ? '#0f172a' : '#334155'}
                          stroke="#ffffff"
                          strokeWidth={4}
                          paintOrder="stroke"
                        >
                          {st.name}
                        </text>
                        {!isMobile && (
                          <text
                            x={STATION_W - 10}
                            y={y + 4}
                            textAnchor="end"
                            fontSize={11}
                            fontWeight={st.major ? 700 : 500}
                            fill="#64748b"
                          >
                            {st.km.toFixed(1)}
                          </text>
                        )}
                      </>
                    )}
                  </g>
                );
              })}
            </svg>

            <svg className={styles.chartArea} width={chartW} height={chartH} role="img" aria-label={cfg.ariaLabel}>
              {timeLines.map((tl) => (
                <line
                  key={`t-${tl.m}`}
                  x1={tl.x}
                  y1={0}
                  x2={tl.x}
                  y2={chartH}
                  stroke={
                    tl.isHour
                      ? '#558b73'
                      : tl.isHalf
                        ? '#8eb8a4'
                        : tl.isTen
                          ? '#b7d4c6'
                          : tl.isFive
                            ? '#d4e6dd'
                            : '#ebf3ef'
                  }
                  strokeWidth={tl.isHour ? 1.8 : tl.isHalf ? 1.2 : tl.isTen ? 0.9 : tl.isFive ? 0.75 : 0.55}
                  strokeDasharray={tl.isHalf && !tl.isHour ? '5 4' : undefined}
                />
              ))}

              {subStations.map((st) => (
                <line
                  key={`s-${st.idx}`}
                  x1={0}
                  y1={yOf(st.idx)}
                  x2={chartW}
                  y2={yOf(st.idx)}
                  stroke={st.major ? '#82a795' : '#e6efea'}
                  strokeWidth={st.major ? 1.3 : 0.8}
                />
              ))}

              {visibleTrains.map((tr) => {
                const tSpec = types[tr.type];
                const coords = [];
                const visPts = [];
                for (const pt of tr.pts) {
                  const [idx, arr, dep, isStop] = pt;
                  if (idx < s0 || idx > s1) continue;
                  const y = yOf(idx);
                  coords.push(`${xOf(arr).toFixed(1)},${y.toFixed(1)}`);
                  if (isStop && dep > arr) coords.push(`${xOf(dep).toFixed(1)},${y.toFixed(1)}`);
                  visPts.push([xOf(arr), y]);
                }
                if (coords.length < 2) return null;
                const ptsStr = coords.join(' ');
                const isSel = selectedId === tr.id;
                let labelEl = null;
                if (tr.type !== 'loc' && visPts.length >= 2 && pxPerMin >= 3.0) {
                  const mid = Math.floor(visPts.length * 0.22);
                  const pA = visPts[mid];
                  const pB = visPts[Math.min(visPts.length - 1, mid + 3)];
                  const ang = (Math.atan2(pB[1] - pA[1], pB[0] - pA[0]) * 180) / Math.PI;
                  const lx = (pA[0] + pB[0]) / 2;
                  const ly = (pA[1] + pB[1]) / 2;
                  if (lx >= 15 && lx <= chartW - 30) {
                    labelEl = (
                      <text
                        x={lx.toFixed(1)}
                        y={(ly - 5).toFixed(1)}
                        transform={`rotate(${ang.toFixed(1)} ${lx.toFixed(1)} ${(ly - 5).toFixed(1)})`}
                        fontSize={11}
                        fontWeight={800}
                        fill={tSpec.color}
                        stroke="#ffffff"
                        strokeWidth={3.5}
                        paintOrder="stroke"
                        pointerEvents="none"
                      >
                        {tr.type.startsWith('izumi') || tr.type === 'limited' ? tr.name.replace('特急', '') : `${tSpec.short} ${tr.no}`}
                      </text>
                    );
                  }
                }
                return (
                  <g key={tr.id}>
                    <polyline
                      data-train-id={tr.id}
                      points={ptsStr}
                      fill="none"
                      stroke={tSpec.color}
                      strokeWidth={isSel ? tSpec.width + 2.5 : tSpec.width}
                      opacity={selectedId && !isSel ? 0.2 : 0.96}
                      strokeLinejoin="round"
                      pointerEvents="none"
                    />
                    <polyline
                      points={ptsStr}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={14}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedId(tr.id)}
                    />
                    {labelEl}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className={styles.zoomCtrl}>
          <button type="button" onClick={() => setPxPerMin((v) => Math.min(28, v * 1.35))}>
            横＋
          </button>
          <button type="button" onClick={() => setPxPerMin((v) => Math.max(1.0, v / 1.35))}>
            横−
          </button>
          <button type="button" onClick={() => setPxPerStation((v) => Math.min(44, v * 1.25))}>
            縦＋
          </button>
          <button type="button" onClick={() => setPxPerStation((v) => Math.max(10, v / 1.25))}>
            縦−
          </button>
          <button
            type="button"
            onClick={() => {
              setPxPerMin(cfg.defaultPxMin);
              setPxPerStation(cfg.defaultPxStation);
            }}
          >
            リセット
          </button>
        </div>

        {selectedTrain && (
          <aside className={styles.trainCard}>
            <div className={styles.cardHead}>
              <button
                type="button"
                className={styles.closeCard}
                aria-label="閉じる"
                onClick={() => setSelectedId(null)}
              >
                <X size={16} />
              </button>
              <strong>
                {selectedTrain.no} {selectedTrain.name}
              </strong>
              <small>
                {selectedTrain.dir === 'down' ? cfg.dirDown : cfg.dirUp}｜
                {stations[selectedTrain.pts[0][0]].name} →{' '}
                {stations[selectedTrain.pts[selectedTrain.pts.length - 1][0]].name}
              </small>
            </div>
            <div className={styles.cardStops}>
              {selectedTrain.pts
                .filter(([, , , isStop]) => isStop)
                .map(([idx, arr, dep]) => {
                  const st = stations[idx];
                  return (
                    <div key={idx} className={`${styles.stopRow} ${st.major ? styles.major : ''}`}>
                      <span>{st.name}</span>
                      <span>{arr === dep ? fmtMin(dep) : `${fmtMin(arr)} / ${fmtMin(dep)}`}</span>
                    </div>
                  );
                })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
