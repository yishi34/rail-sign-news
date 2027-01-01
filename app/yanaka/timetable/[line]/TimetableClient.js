'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import styles from './timetable.module.css';

function formatTime(min) {
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h}:${String(mm).padStart(2, '0')}`;
}

function groupByHour(entries, trainMeta, typeFilter) {
  const map = new Map();
  let count = 0;
  for (const entry of entries) {
    const [depMin, tIdx, arrMin] = entry;
    const meta = trainMeta[tIdx];
    if (!meta) continue;
    const typeKey = meta[1];
    if (typeFilter !== 'all' && typeKey !== typeFilter) continue;
    const h = Math.floor(depMin / 60);
    const mm = depMin % 60;
    if (!map.has(h)) map.set(h, []);
    map.get(h).push({ depMin, arrMin, mm, tIdx, meta });
    count++;
  }
  const hours = [...map.keys()].sort((a, b) => a - b);
  return { hours, map, count };
}

function makeShortMark(typeInfo) {
  if (!typeInfo) return '';
  if (typeInfo.short === '普通') return '';
  return typeInfo.short;
}

export default function TimetableClient({ data, lineTabs }) {
  const { config, stations, types, trainMeta, down, up } = data;
  const [stationIdx, setStationIdx] = useState(0);
  const [search, setSearch] = useState('');
  const [dirMode, setDirMode] = useState('both'); // 'both' | 'down' | 'up'
  const [typeFilter, setTypeFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const station = stations[stationIdx] || stations[0];

  const majorStations = useMemo(() => {
    const majors = stations.filter((s) => s.major);
    if (majors.length <= 16) return majors;
    // 東海ラインなど主要駅が多い場合は間引きつつ始点・終点を含める
    const step = Math.ceil(majors.length / 14);
    const picked = [];
    for (let i = 0; i < majors.length; i += step) picked.push(majors[i]);
    const last = majors[majors.length - 1];
    if (picked[picked.length - 1]?.idx !== last.idx) picked.push(last);
    return picked;
  }, [stations]);

  const filteredStations = useMemo(() => {
    const q = search.trim();
    if (!q) return stations;
    const matched = stations.filter((s) => s.name.includes(q));
    return matched.length > 0 ? matched : stations;
  }, [stations, search]);

  const typeKeys = useMemo(() => Object.keys(types), [types]);

  const downGrouped = useMemo(
    () => groupByHour(down[stationIdx] || [], trainMeta, typeFilter),
    [down, stationIdx, trainMeta, typeFilter]
  );
  const upGrouped = useMemo(
    () => groupByHour(up[stationIdx] || [], trainMeta, typeFilter),
    [up, stationIdx, trainMeta, typeFilter]
  );

  // 全日レンジをそろえる（存在する最小〜最大の時）
  const hourRange = useMemo(() => {
    const all = [];
    if (dirMode !== 'up') all.push(...downGrouped.hours);
    if (dirMode !== 'down') all.push(...upGrouped.hours);
    if (all.length === 0) return [];
    const minH = Math.min(...all);
    const maxH = Math.max(...all);
    const list = [];
    for (let h = minH; h <= maxH; h++) list.push(h);
    return list;
  }, [dirMode, downGrouped.hours, upGrouped.hours]);

  const handleSelectStation = (idx) => {
    setStationIdx(idx);
    setSelected(null);
  };

  const renderBoard = (dirKey, title, grouped, headerColor) => {
    const showHours = hourRange.length > 0 ? hourRange : grouped.hours;
    return (
      <section className={styles.board} aria-label={title}>
        <div className={styles.boardHeader} style={{ background: headerColor }}>
          <span className={styles.boardDir}>{title}</span>
          <span className={styles.boardCount}>{grouped.count}本</span>
        </div>
        {grouped.count === 0 ? (
          <div className={styles.emptyBoard}>
            {typeFilter !== 'all'
              ? 'この種別の発車列車はありません。'
              : '当駅発着の終点側のため、この方面の発車列車はありません。'}
          </div>
        ) : (
          <div className={styles.tableWrap}>
            {showHours.map((h) => {
              const items = grouped.map.get(h) || [];
              return (
                <div className={styles.hourRow} key={h}>
                  <div className={styles.hourCell}>{h >= 24 ? `翌${h - 24}` : h}</div>
                  <div className={styles.minsCell}>
                    {items.length === 0 ? (
                      <span className={styles.emptyMins}>—</span>
                    ) : (
                      items.map((item, i) => {
                        const tInfo = types[item.meta[1]];
                        const mark = makeShortMark(tInfo);
                        const isSel =
                          selected &&
                          selected.dir === dirKey &&
                          selected.depMin === item.depMin &&
                          selected.tIdx === item.tIdx;
                        const destShort = item.meta[3];
                        const color = tInfo?.color || '#17252a';
                        return (
                          <button
                            type="button"
                            key={`${item.tIdx}-${item.depMin}-${i}`}
                            className={`${styles.depItem} ${isSel ? styles.depItemSelected : ''}`}
                            onClick={() => setSelected({ dir: dirKey, ...item, tInfo })}
                            title={`${formatTime(item.depMin)}発 ${item.meta[2]}（${item.meta[0]}）${item.meta[4]}行`}
                          >
                            {mark && (
                              <span className={styles.depMark} style={{ color }}>
                                {mark}
                              </span>
                            )}
                            <span className={styles.depMin} style={{ color }}>
                              {String(item.mm).padStart(2, '0')}
                            </span>
                            {destShort && <span className={styles.depDest}>{destShort.slice(0, 4)}</span>}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div className={styles.brandGroup}>
            <Link href="/yanaka/timetable" className={styles.backLink}>
              <ArrowLeft size={15} />
              時刻表一覧
            </Link>
            <span className={styles.lineBadge} style={{ background: config.color }}>
              {config.code}
            </span>
            <div className={styles.titleWrap}>
              <h1 className={styles.title}>{config.name} 駅別時刻表</h1>
              <div className={styles.subtitle}>
                {config.en}・{stations.length}駅・ダイヤグラム連動（{data.trainCount.toLocaleString()}列車）
              </div>
            </div>
          </div>
          <Link
            href={config.diagramHref}
            className={styles.diagramLink}
            style={{ color: config.textColor, background: config.bg }}
          >
            ダイヤグラムを見る →
          </Link>
        </div>

        <nav className={styles.lineTabs} aria-label="路線切り替え">
          {lineTabs.map((tab) => {
            const active = tab.id === config.id;
            return (
              <Link
                key={tab.id}
                href={`/yanaka/timetable/${tab.id}`}
                className={`${styles.lineTab} ${active ? styles.lineTabActive : ''}`}
                style={active ? { background: tab.color } : undefined}
              >
                <span className={styles.lineTabCode}>{tab.code}</span>
                <span>{tab.name.replace(/^谷鉄\s*/, '')}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <main className={styles.container}>
        <section className={styles.controls} aria-label="駅と表示条件の選択">
          <div className={styles.controlRow}>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="tt-station-search">
                駅名を検索
              </label>
              <input
                id="tt-station-search"
                type="text"
                className={styles.searchInput}
                placeholder="例：品川、小田原、静岡…"
                value={search}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearch(val);
                  const q = val.trim();
                  if (q) {
                    const hit = stations.find((s) => s.name.includes(q));
                    if (hit) handleSelectStation(hit.idx);
                  }
                }}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="tt-station-select">
                駅を選択（{filteredStations.length}駅）
              </label>
              <select
                id="tt-station-select"
                className={styles.select}
                value={stationIdx}
                onChange={(e) => handleSelectStation(Number(e.target.value))}
              >
                {filteredStations.map((s) => (
                  <option key={s.idx} value={s.idx}>
                    {s.name}（{s.km}km）{s.major ? ' ★' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.stationQuickNav}>
            <span className={styles.quickLabel}>主要駅:</span>
            {majorStations.map((s) => {
              const active = s.idx === stationIdx;
              const short = s.name.replace(/^谷鉄/, '');
              const dup = majorStations.filter((x) => x.name.replace(/^谷鉄/, '') === short).length > 1;
              return (
                <button
                  type="button"
                  key={s.idx}
                  className={`${styles.quickChip} ${active ? styles.quickChipActive : ''}`}
                  style={active ? { background: config.color } : undefined}
                  onClick={() => handleSelectStation(s.idx)}
                >
                  {dup ? s.name : short}
                </button>
              );
            })}
          </div>

          <div className={styles.filterBar}>
            <div className={styles.typeFilters}>
              <button
                type="button"
                className={`${styles.typeChip} ${typeFilter === 'all' ? styles.typeChipActive : ''}`}
                onClick={() => setTypeFilter('all')}
              >
                全種別
              </button>
              {typeKeys.map((key) => {
                const info = types[key];
                const active = typeFilter === key;
                return (
                  <button
                    type="button"
                    key={key}
                    className={`${styles.typeChip} ${active ? styles.typeChipActive : ''}`}
                    onClick={() => setTypeFilter(active ? 'all' : key)}
                  >
                    <span className={styles.typeDot} style={{ background: info.color }} />
                    <span>{info.name}</span>
                  </button>
                );
              })}
            </div>

            <div className={styles.dirToggle} role="tablist" aria-label="方面切り替え">
              <button
                type="button"
                className={`${styles.dirBtn} ${dirMode === 'both' ? styles.dirBtnActive : ''}`}
                onClick={() => setDirMode('both')}
              >
                上下両方
              </button>
              <button
                type="button"
                className={`${styles.dirBtn} ${dirMode === 'down' ? styles.dirBtnActive : ''}`}
                onClick={() => setDirMode('down')}
              >
                下り
              </button>
              <button
                type="button"
                className={`${styles.dirBtn} ${dirMode === 'up' ? styles.dirBtnActive : ''}`}
                onClick={() => setDirMode('up')}
              >
                上り
              </button>
            </div>
          </div>
        </section>

        <section className={styles.stationHero} style={{ borderLeftColor: config.color }}>
          <div className={styles.stationHeroLeft}>
            <div className={styles.stationNameRow}>
              <h2 className={styles.stationName}>{station.name}駅</h2>
              <span className={styles.stationKm}>{station.km} km地点</span>
            </div>
            <div className={styles.stationMeta}>
              発車本数：下り {downGrouped.count}本 ／ 上り {upGrouped.count}本（{config.name}）
            </div>
          </div>
          <div className={styles.stationNavBtns}>
            <button
              type="button"
              className={styles.navBtn}
              disabled={stationIdx <= 0}
              onClick={() => handleSelectStation(stationIdx - 1)}
            >
              <ChevronLeft size={16} />
              前の駅
            </button>
            <button
              type="button"
              className={styles.navBtn}
              disabled={stationIdx >= stations.length - 1}
              onClick={() => handleSelectStation(stationIdx + 1)}
            >
              次の駅
              <ChevronRight size={16} />
            </button>
          </div>
        </section>

        <div className={`${styles.boardsGrid} ${dirMode !== 'both' ? styles.boardsGridSingle : ''}`}>
          {dirMode !== 'up' && renderBoard('down', config.dirDown, downGrouped, config.color)}
          {dirMode !== 'down' && renderBoard('up', config.dirUp, upGrouped, '#1f4e3d')}
        </div>

        <p className={styles.note}>
          ※ 各発車時刻をクリック／タップすると列車番号・始発・行先が表示されます。この時刻表は
          <Link href={config.diagramHref} style={{ color: config.textColor, fontWeight: 700 }}>
            {config.name} ダイヤグラム
          </Link>
          のデータから自動生成されています。
        </p>
      </main>

      {selected && (
        <div className={styles.detailBar} role="status" aria-live="polite">
          <div className={styles.detailContent}>
            <div className={styles.detailTop}>
              <span
                className={styles.detailTypeBadge}
                style={{ background: selected.tInfo?.color || '#18804a' }}
              >
                {selected.meta[2]}
              </span>
              <span className={styles.detailTime}>
                {station.name} {formatTime(selected.depMin)}発
              </span>
              <span>→ {selected.meta[4]}行</span>
            </div>
            <div className={styles.detailSub}>
              列車番号：{selected.meta[0] || '—'} ／ 始発：{selected.meta[6]} ／ 到着：
              {formatTime(selected.arrMin)}（{selected.dir === 'up' ? '上り' : '下り'}）
            </div>
          </div>
          <button
            type="button"
            className={styles.detailClose}
            aria-label="閉じる"
            onClick={() => setSelected(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
