'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, SlidersHorizontal, X } from 'lucide-react';
import styles from './diagram.module.css';

const REGION_TABS = [
  { label: '関東（東京〜熱海）', range: [0, 93] },
  { label: '東海（熱海〜名古屋）', range: [93, 214] },
  { label: '関西（名古屋〜大阪梅田）', range: [214, 277] },
  { label: '全線585km', range: [0, 277] },
];

const TIME_TABS = [
  { label: '全日 5:00〜24:30', range: [300, 1470], pxMin: 3.5 },
  { label: '朝 6:30〜9:30', range: [390, 570], pxMin: 10.5 },
  { label: '昼 10:00〜15:00', range: [600, 900], pxMin: 6.5 },
  { label: '夕 17:00〜21:00', range: [1020, 1260], pxMin: 10.5 },
];

function fmtMin(m) {
  const tot = Math.round(m);
  return `${Math.floor(tot / 60)}:${String(tot % 60).padStart(2, '0')}`;
}

export default function TokaiDiagramClient({ diagram }) {
  const { stations, types, trains } = diagram;
  const [range, setRange] = useState([0, 93]);
  const [timeRange, setTimeRange] = useState([390, 570]);
  const [pxPerMin, setPxPerMin] = useState(10.5);
  const [pxPerStation, setPxPerStation] = useState(26);
  const [dirFilter, setDirFilter] = useState('both');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);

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
            <span className={styles.badge}>YH 東海</span>
            <div className={styles.title}>
              <strong>東海ライン本線 ダイヤグラム</strong>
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
            <span>{controlsOpen ? '閉じる' : '区間・時間'}</span>
          </button>
        </div>

        <div className={`${styles.controlsBar} ${controlsOpen ? styles.open : ''}`}>
          <div className={styles.segGroup} role="group" aria-label="表示区間">
            {REGION_TABS.map((tab) => {
              const active = range[0] === tab.range[0] && range[1] === tab.range[1];
              return (
                <button
                  key={tab.label}
                  type="button"
                  className={`${styles.segBtn} ${active ? styles.active : ''}`}
                  onClick={() => {
                    setRange(tab.range);
                    setPxPerStation(tab.range[1] - tab.range[0] > 180 ? 15 : 26);
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className={styles.segGroup} role="group" aria-label="時間帯">
            {TIME_TABS.map((tab) => {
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
              <option value="down">下り（大阪梅田方面）</option>
              <option value="up">上り（東京方面）</option>
            </select>
            <select aria-label="種別" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="all">全種別（特急〜普通）</option>
              <option value="express">優等列車のみ</option>
              <option value="izumi">特急いずみのみ</option>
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

            <svg className={styles.chartArea} width={chartW} height={chartH} role="img" aria-label="東海ライン ダイヤグラム">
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
                        {tr.type.startsWith('izumi') ? tr.name.replace('特急', '') : `${tSpec.short} ${tr.no}`}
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
              setPxPerMin(10.5);
              setPxPerStation(26);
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
                {selectedTrain.dir === 'down' ? '下り（大阪梅田方面）' : '上り（東京方面）'}｜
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
