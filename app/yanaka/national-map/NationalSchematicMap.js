'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { select } from 'd3-selection';
import { zoom, zoomIdentity } from 'd3-zoom';
import {
  ArrowLeft,
  Plus,
  Minus,
  Maximize,
  Crosshair,
  Download,
  Printer,
  Search,
  X,
  Layers,
} from 'lucide-react';
import styles from '../metro-map/map.module.css';

const MAX_PNG_PIXELS = 16_000_000;

const NationalMapContent = memo(function NationalMapContent({
  routes,
  externalRoutes,
  faintLines,
  rapidLines,
  routeBadges,
  stations,
  externalThroughLines,
  routesById,
  sheet,
  totalStops,
  northX,
  active,
  selected,
  onSelectStation,
  onToggleRoute,
}) {
  return (
    <>
      <rect y={sheet.top} width={sheet.width} height={sheet.height} fill="#ffffff" />

      {/* シート上部ヘッダー */}
      <g transform={`translate(0, ${sheet.top})`}>
      <rect x="140" y="95" width="38" height="240" fill="#e5b92b" />
      <rect x="196" y="95" width="38" height="240" fill="#18804a" />
      <text x="290" y="216" fontSize="176" fontWeight="700" fill="#17252a">
        谷中日本鉄道　全国路線図
      </text>
      <text x="292" y="320" fontSize="68" letterSpacing="1.1" fill="#667176">
        YANAKA JAPAN RAILWAY / NATIONWIDE NETWORK ({routes.length} LINES · {totalStops.toLocaleString()} STATIONS)
      </text>
      <g fill="#526268" stroke="#526268" aria-label="北が上">
        <text x={northX} y="160" textAnchor="middle" fontSize="64" fontWeight="800" stroke="none">
          北
        </text>
        <path
          d={`M${northX} 355 V215 M${northX - 38} 255 L${northX} 215 L${northX + 38} 255`}
          fill="none"
          strokeWidth="12"
          strokeLinejoin="round"
        />
      </g>
      <line x1="140" x2={sheet.width - 140} y1="395" y2="395" stroke="#18804a" strokeWidth="14" />
      </g>

      {/* 他社線直通（橋本→京王線など） */}
      {externalThroughLines.map((t) => {
        const end = t.path[t.path.length - 1];
        const prev = t.path[t.path.length - 2];
        const angle = (Math.atan2(end[1] - prev[1], end[0] - prev[0]) * 180) / Math.PI;
        return (
          <g key={t.id} opacity={active && active !== t.routeId ? 0.1 : 1}>
            <polyline
              points={t.path.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke="#ffffff"
              strokeWidth="40"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <polyline
              points={t.path.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke={t.color}
              strokeWidth="22"
              strokeDasharray="44 26"
              strokeLinejoin="round"
              strokeLinecap="butt"
            />
            <polygon
              points="-8,-22 36,0 -8,22 4,0"
              transform={`translate(${end[0]}, ${end[1]}) rotate(${angle})`}
              fill={t.color}
              stroke="#ffffff"
              strokeWidth="6"
              paintOrder="stroke"
              strokeLinejoin="round"
            />
            <text
              x={t.labelPos.x}
              y={t.labelPos.y}
              textAnchor={t.labelAnchor || 'start'}
              dominantBaseline="central"
              fontSize="38"
              fontWeight="700"
              fill={t.color}
              stroke="#ffffff"
              strokeWidth="10"
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              {t.label}
            </text>
            <title>{t.name}</title>
          </g>
        );
      })}

      {/* 他社線（東急東谷線など） */}
      {externalRoutes.map((r) => (
        <g key={r.id} opacity={active && active !== r.id ? 0.1 : 1}>
          <polyline
            points={r.path.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke="#ffffff"
            strokeWidth="44"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            points={r.path.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={r.color}
            strokeWidth="26"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* 東武野田線（薄い他社連絡ルート） */}
      {faintLines.map((f) => (
        <g key={f.id} opacity={active ? 0.08 : 0.5}>
          <polyline
            points={f.path.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={f.color}
            strokeWidth="16"
            strokeDasharray="36 22"
            strokeLinejoin="round"
            strokeLinecap="butt"
          />
          <text
            x={f.labelPos.x}
            y={f.labelPos.y - 34}
            textAnchor="middle"
            fontSize="36"
            fontWeight="700"
            fill={f.color}
            stroke="#ffffff"
            strokeWidth="10"
            paintOrder="stroke"
          >
            {f.label}
          </text>
          <title>{f.name}</title>
        </g>
      ))}

      {/* 全路線の八方位模式パス（路面電車は白破線芯入り） */}
      {routes.map((r) => (
        <g key={r.id} opacity={active && active !== r.id ? 0.1 : 1}>
          <polyline
            points={r.path.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke="#ffffff"
            strokeWidth="46"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            points={r.path.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={r.color}
            strokeWidth="30"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {r.isTram && (
            <polyline
              points={r.path.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke="#ffffff"
              strokeWidth="9"
              strokeDasharray="16 16"
              strokeLinejoin="round"
              strokeLinecap="butt"
            />
          )}
        </g>
      ))}

      {/* 快速線（並行する二重線）。停車駅だけ印を描き、通過する駅には印を描かない */}
      {rapidLines.map((rl) => (
        <g key={rl.id} opacity={active && active !== rl.routeId ? 0.1 : 1}>
          <polyline
            points={rl.path.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke="#ffffff"
            strokeWidth="46"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            points={rl.path.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={rl.color}
            strokeWidth="30"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            points={rl.path.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke="#ffffff"
            strokeWidth="7"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* 快速線と緩行線をつなぐ部分は乗換駅と同じカプセル表示 */}
          <g strokeLinecap="round">
            {rl.stops.map((s) => (
              <line key={`rlo-${s.index}`} x1={s.x} y1={s.y} x2={s.ex} y2={s.ey} stroke="#243239" strokeWidth="46" />
            ))}
            {rl.stops.map((s) => (
              <line key={`rlf-${s.index}`} x1={s.x} y1={s.y} x2={s.ex} y2={s.ey} stroke="#ffffff" strokeWidth="32" />
            ))}
          </g>
          {rl.stops.map((s) => (
            <circle key={`rlm-${s.index}`} cx={s.ex} cy={s.ey} r="15" fill="#ffffff" stroke={rl.color} strokeWidth="5" />
          ))}
          {rl.tags.map((tg, ti) => (
            <text
              key={ti}
              x={tg.x}
              y={tg.y}
              transform={`rotate(${tg.angle} ${tg.x} ${tg.y})`}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="26"
              fontWeight="800"
              fill={rl.color}
              stroke="#ffffff"
              strokeWidth="9"
              paintOrder="stroke"
            >
              快速線
            </text>
          ))}
          <title>{rl.name}</title>
        </g>
      ))}
      {/* 全駅マーカー・乗換カプセル・駅名ラベル */}
      {stations.map((s) => (
        <g
          key={s.id}
          className={styles.stationNode}
          opacity={active && !s.routes.includes(active) ? 0.14 : 1}
          onClick={() => onSelectStation(s.id)}
        >
          {s.routes.length > 1 && (
            <g strokeLinecap="round">
              {s.externalTransfers?.length > 0 &&
                s.platforms.map((p, i) => (
                  <line key={`ext-${i}`} x1={s.x} y1={s.y} x2={p.x} y2={p.y} stroke="#0072bc" strokeWidth="56" />
                ))}
              {s.platforms.map((p, i) => (
                <line key={`outline-${i}`} x1={s.x} y1={s.y} x2={p.x} y2={p.y} stroke="#243239" strokeWidth="46" />
              ))}
              {s.platforms.map((p, i) => (
                <line key={`fill-${i}`} x1={s.x} y1={s.y} x2={p.x} y2={p.y} stroke="#ffffff" strokeWidth="32" />
              ))}
            </g>
          )}
          {s.routes.length === 1 && s.externalTransfers?.length > 0 && (
            <circle cx={s.x} cy={s.y} r="23" fill="none" stroke="#0072bc" strokeWidth="4.5" />
          )}
          {s.platforms.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="15"
              fill="#ffffff"
              stroke={routesById.get(p.route).color}
              strokeWidth="5"
            />
          ))}
          {selected === s.id && (
            <circle data-selection="" cx={s.x} cy={s.y} r="46" fill="none" stroke="#ec562c" strokeWidth="8" />
          )}
          <text
            className={styles.natLabel}
            x={s.label.x}
            y={s.label.y}
            textAnchor={s.label.anchor}
            dominantBaseline="central"
            writingMode={s.label.vertical ? 'vertical-rl' : undefined}
            fontSize={s.label.size}
            fontWeight={s.routes.length > 1 ? '700' : '600'}
            fill="#17252a"
            stroke="#ffffff"
            strokeWidth="11"
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            {s.name}
          </text>
          <title>
            {`${s.names.join(' / ')}: ${s.routes.map((id) => routesById.get(id).name).join('・')}${
              s.externalTransfers?.length ? ` ｜ 他社線乗換: ${s.externalTransfers.join('・')}` : ''
            }`}
          </title>
        </g>
      ))}

      {/* 路線の横のナンバリング板（路線記号＋路線名） */}
      {routeBadges.map((b, i) => {
        const x = b.cx - b.w / 2;
        const y = b.cy - b.h / 2;
        const isTramBadge = routesById.get(b.id)?.isTram;
        const labelText = isTramBadge ? `${b.name} (路面)` : b.name;
        return (
          <g
            key={`${b.id}-${i}`}
            opacity={active && active !== b.id ? 0.14 : 1}
            style={{ cursor: 'pointer' }}
            onClick={() => onToggleRoute(b.id)}
          >
            <rect
              x={x}
              y={y}
              width={b.w}
              height={b.h}
              rx="14"
              fill={b.color}
              stroke="#ffffff"
              strokeWidth="6"
            />
            <rect x={x + 10} y={y + 10} width="84" height={b.h - 20} rx="8" fill="#ffffff" />
            <text
              x={x + 52}
              y={b.cy + 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="32"
              fontWeight="800"
              fill={b.color}
            >
              {b.code}
            </text>
            <text
              x={x + 110}
              y={b.cy + 2}
              dominantBaseline="central"
              fontSize="38"
              fontWeight="800"
              fill="#ffffff"
            >
              {labelText}
            </text>
            <title>{`${b.code} ${labelText}`}</title>
          </g>
        );
      })}

      {/* 下部凡例（8列×8行＝64路線まで） */}
      <line x1="140" x2={sheet.width - 140} y1="24740" y2="24740" stroke="#dce2e3" strokeWidth="10" />
      {routes.map((r, i) => (
        <g key={r.id} transform={`translate(${180 + (i % 8) * 4450}, ${24860 + Math.floor(i / 8) * 118})`}>
          <line x1="0" y1="0" x2="180" y2="0" stroke={r.color} strokeWidth="42" strokeLinecap="round" />
          {r.isTram && (
            <line x1="10" y1="0" x2="170" y2="0" stroke="#ffffff" strokeWidth="10" strokeDasharray="16 16" />
          )}
          <text x="220" y="28" fontSize="92" fill="#243239">
            {r.code ? `${r.code}  ` : ''}
            {r.name}
            {r.isTram ? '（路面）' : ''}
          </text>
        </g>
      ))}
      <text x="180" y="25880" fontSize="72" fill="#626c70">
        ○ 駅　◎ 乗換駅　◎(青枠) 他社線乗換（駅をクリックして詳細表示）　╌▶ 他社線直通　白破線入り＝路面電車　二重線＝快速線（停車駅のみ印）・単線＝緩行線（各駅停車）　｜　空想鉄道No.522953 KML準拠・全国{routes.length}路線（延べ{totalStops.toLocaleString()}駅）
      </text>
    </>
  );
});

export default function NationalSchematicMap({ diagram }) {
  const { routes, externalRoutes = [], faintLines = [], rapidLines = [], routeBadges = [], stations, externalThroughLines = [], sheet, totalStops } = diagram;
  const svgRef = useRef(null);
  const groupRef = useRef(null);
  const zoomRef = useRef(null);
  const viewportRef = useRef(null);
  const zoomPctRef = useRef(null);

  const [active, setActive] = useState(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [legendOpen, setLegendOpen] = useState(false);
  const [zoomPct, setZoomPct] = useState(100);

  const routesById = useMemo(() => new Map([...routes, ...externalRoutes].map((r) => [r.id, r])), [routes, externalRoutes]);

  const trimmedQuery = query.trim();
  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return stations
      .filter((s) => s.names.some((n) => n.trim().includes(trimmedQuery)))
      .slice(0, 15);
  }, [stations, trimmedQuery]);

  useEffect(() => {
    const svgEl = svgRef.current;
    const viewportEl = viewportRef.current;
    const svg = select(svgEl);

    const calcWheelDelta = (event) => {
      const unit = event.deltaMode === 1 ? 3 : event.deltaMode === 2 ? 1 : 100;
      const step = Math.max(-2, Math.min(2, -event.deltaY / unit));
      return step * 0.55 * (event.ctrlKey ? 1.8 : 1);
    };

    const behavior = zoom()
      .scaleExtent([0.45, 50])
      .clickDistance(4)
      .wheelDelta(calcWheelDelta)
      .on('start', () => svgEl.setAttribute('data-moving', '1'))
      .on('zoom', (event) => {
        svgEl.setAttribute('data-lod', event.transform.k < 2.5 ? 'low' : 'high');
        select(groupRef.current).attr('transform', event.transform);
        if (zoomPctRef.current) {
          zoomPctRef.current.textContent = `${Math.round(event.transform.k * 100)}%`;
        }
      })
      .on('end', (event) => {
        svgEl.removeAttribute('data-moving');
        svgEl.setAttribute('data-lod', event.transform.k < 2.5 ? 'low' : 'high');
        setZoomPct(Math.round(event.transform.k * 100));
      });

    svgEl.setAttribute('data-lod', 'low');

    svg.call(behavior);
    zoomRef.current = behavior;

    const handleViewportWheel = (event) => {
      if (event.deltaY === 0) return;
      event.preventDefault();
      if (svgEl && svgEl.contains(event.target)) return;
      const factor = Math.pow(2, calcWheelDelta(event));
      svg.call(behavior.scaleBy, factor);
    };

    if (viewportEl) {
      viewportEl.addEventListener('wheel', handleViewportWheel, { passive: false });
    }

    return () => {
      svg.on('.zoom', null);
      if (viewportEl) {
        viewportEl.removeEventListener('wheel', handleViewportWheel);
      }
      zoomRef.current = null;
    };
  }, []);

  function reset() {
    if (!zoomRef.current) return;
    select(svgRef.current).call(zoomRef.current.transform, zoomIdentity);
    setSelected(null);
    setActive(null);
  }

  function focusStation(station, k = 12) {
    if (!zoomRef.current) return;
    setSelected(station.id);
    setQuery('');
    setLegendOpen(false);
    select(svgRef.current).call(
      zoomRef.current.transform,
      zoomIdentity.translate(sheet.width / 2 - station.x * k, sheet.top + sheet.height / 2 - station.y * k).scale(k)
    );
  }

  function focusCenter() {
    const hub = stations.find((s) => s.id === '谷鉄東京') || stations[0];
    if (!hub || !zoomRef.current) return;
    const k = 6.0;
    select(svgRef.current).call(
      zoomRef.current.transform,
      zoomIdentity.translate(sheet.width / 2 - hub.x * k, sheet.top + sheet.height / 2 - hub.y * k).scale(k)
    );
  }

  function makeSVG() {
    const copy = svgRef.current.cloneNode(true);
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.removeAttribute('data-lod');
    copy.removeAttribute('data-moving');
    copy.setAttribute('width', String(sheet.width));
    copy.setAttribute('height', String(sheet.height));
    copy.querySelector('[data-map-content]').removeAttribute('transform');
    copy.querySelectorAll('[opacity]').forEach((n) => n.removeAttribute('opacity'));
    copy.querySelectorAll('[data-selection]').forEach((n) => n.remove());
    return new XMLSerializer().serializeToString(copy);
  }

  function save(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function download(format) {
    setBusy(true);
    setError('');
    let url;
    try {
      await document.fonts.ready;
      const blob = new Blob([makeSVG()], { type: 'image/svg+xml;charset=utf-8' });
      if (format === 'svg') {
        save(blob, 'yanaka-national-network.svg');
        return;
      }
      url = URL.createObjectURL(blob);
      const img = new Image();
      img.src = url;
      await img.decode();
      const totalPixels = sheet.width * sheet.height;
      const scale = totalPixels > MAX_PNG_PIXELS ? Math.sqrt(MAX_PNG_PIXELS / totalPixels) : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(sheet.width * scale);
      canvas.height = Math.round(sheet.height * scale);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!png) throw new Error('export');
      save(png, 'yanaka-national-network.png');
    } catch {
      setError('画像を保存できませんでした。もう一度お試しください。');
    } finally {
      if (url) URL.revokeObjectURL(url);
      setBusy(false);
    }
  }

  const chosen = stations.find((s) => s.id === selected);
  const northX = sheet.width - 320;
  const handleSelectStation = useCallback((id) => setSelected(id), []);
  const handleToggleRoute = useCallback((id) => {
    setActive((prev) => (prev === id ? null : id));
    setSelected(null);
  }, []);

  return (
    <main className={styles.app}>
      <header className={styles.toolbar}>
        <Link href="/yanaka/routemap" className={styles.icon} title="路線図一覧へ" aria-label="路線図一覧へ">
          <ArrowLeft size={20} />
        </Link>
        <div className={styles.title}>
          <strong>全国路線図</strong>
          <span>谷中日本鉄道（{routes.length}路線・{totalStops.toLocaleString()}駅）</span>
        </div>
        <div className={styles.search}>
          <Search size={17} />
          <input
            aria-label="駅名を検索"
            placeholder="駅名を検索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchResults[0]) focusStation(searchResults[0]);
              if (e.key === 'Escape') setQuery('');
            }}
          />
          {query && (
            <button title="検索をクリア" aria-label="検索をクリア" onClick={() => setQuery('')}>
              <X size={16} />
            </button>
          )}
          {query && (
            <div className={styles.results}>
              {searchResults.length ? (
                searchResults.map((s) => (
                  <button key={s.id} onClick={() => focusStation(s)}>
                    <span>{s.name}</span>
                    <small>{s.routes.map((id) => routesById.get(id).name).join('・')}</small>
                  </button>
                ))
              ) : (
                <p>該当する駅はありません</p>
              )}
            </div>
          )}
        </div>
        <div className={styles.exports}>
          <button onClick={() => download('svg')} disabled={busy}>
            <Download size={16} />
            SVG
          </button>
          <button onClick={() => download('png')} disabled={busy}>
            <Download size={16} />
            PNG
          </button>
          <button className={styles.icon} title="印刷" aria-label="印刷" onClick={() => window.print()}>
            <Printer size={19} />
          </button>
        </div>
      </header>

      <div className={styles.body}>
        <aside className={`${styles.legend} ${legendOpen ? styles.open : ''}`}>
          <div className={styles.legendHeading}>
            <strong>路線一覧</strong>
            <span>{routes.length}路線</span>
          </div>
          <button className={styles.all} aria-pressed={!active} onClick={() => setActive(null)}>
            全{routes.length}路線を表示（{totalStops.toLocaleString()}駅）
          </button>
          {routes.map((r) => (
            <button
              key={r.id}
              aria-pressed={active === r.id}
              onClick={() => {
                setActive(active === r.id ? null : r.id);
                setSelected(null);
              }}
              className={styles.route}
            >
              <span style={{ background: r.color }} />
              <span>
                {r.code ? <b style={{ color: r.color, marginRight: 6, fontWeight: 800 }}>{r.code}</b> : null}
                {r.name}
                {r.isTram ? '（路面）' : ''}
              </span>
              <small>{r.stops.length}駅</small>
            </button>
          ))}
          <p className={styles.note}>
            空想鉄道 No.522953 のKML正データを基に、全国{routes.length}路線・延べ{totalStops.toLocaleString()}駅の地理的位置関係を保って白紙上に直線模式化しています。マウスホイールで拡大縮小・ドラッグで移動できます。
          </p>
          <div className={styles.links}>
            <Link href="/yanaka/metro-map" className={styles.other}>
              首都圏路線図を見る
            </Link>
            <Link href="/yanaka/routemap" className={styles.other}>
              路線別路線図一覧
            </Link>
          </div>
        </aside>

        <section className={styles.viewport} ref={viewportRef} aria-label="全国路線図">
          <svg
            ref={svgRef}
            viewBox={`0 ${sheet.top} ${sheet.width} ${sheet.height}`}
            className={styles.svg}
            role="img"
            aria-label={`谷中日本鉄道 全国${routes.length}路線 延べ${totalStops}駅の全国路線図`}
          >
            <title>谷中日本鉄道 全国路線図</title>
            <g ref={groupRef} data-map-content="" fontFamily='Arial, "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif' style={{ willChange: 'transform' }}>
              <NationalMapContent
                routes={routes}
                externalRoutes={externalRoutes}
                faintLines={faintLines}
                rapidLines={rapidLines}
                routeBadges={routeBadges}
                stations={stations}
                externalThroughLines={externalThroughLines}
                routesById={routesById}
                sheet={sheet}
                totalStops={totalStops}
                northX={northX}
                active={active}
                selected={selected}
                onSelectStation={handleSelectStation}
                onToggleRoute={handleToggleRoute}
              />
            </g>
          </svg>

          <div className={styles.controls}>
            <button
              type="button"
              title="拡大"
              aria-label="拡大"
              onClick={() => zoomRef.current && select(svgRef.current).call(zoomRef.current.scaleBy, 1.5)}
            >
              <Plus size={20} />
            </button>
            <button
              type="button"
              title="縮小"
              aria-label="縮小"
              onClick={() => zoomRef.current && select(svgRef.current).call(zoomRef.current.scaleBy, 1 / 1.5)}
            >
              <Minus size={20} />
            </button>
            <button
              type="button"
              ref={zoomPctRef}
              className={styles.zoomBadge}
              title="倍率をリセット（全体を表示）"
              aria-label={`現在倍率 ${zoomPct}%・全体を表示`}
              onClick={reset}
            >
              {zoomPct}%
            </button>
            <button type="button" title="首都圏を表示" aria-label="首都圏を表示" onClick={focusCenter}>
              <Crosshair size={19} />
            </button>
            <button type="button" title="全体を表示" aria-label="全体を表示" onClick={reset}>
              <Maximize size={19} />
            </button>
            <button
              type="button"
              className={styles.mobileLegend}
              title="路線一覧"
              aria-label="路線一覧"
              aria-expanded={legendOpen}
              onClick={() => setLegendOpen(!legendOpen)}
            >
              <Layers size={20} />
            </button>
          </div>

          {chosen && (
            <div className={styles.station}>
              <button title="駅情報を閉じる" aria-label="駅情報を閉じる" onClick={() => setSelected(null)}>
                <X size={17} />
              </button>
              <strong>{chosen.name}</strong>
              {chosen.names.length > 1 && <small>{chosen.names.join(' / ')}</small>}
              <span>
                {chosen.isExternalStation
                  ? `${chosen.routes.map((id) => routesById.get(id).name).join('・')}（他社線）`
                  : chosen.routes.map((id) => routesById.get(id).name).join('・')}
              </span>
              {chosen.externalTransfers?.length > 0 && (
                <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #e5eaec' }}>
                  <strong style={{ fontSize: 12, color: '#0072bc', display: 'block', marginBottom: 2 }}>他社線乗換</strong>
                  <span style={{ fontSize: 12, color: '#243239' }}>{chosen.externalTransfers.join('・')}</span>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className={styles.error}>
              <span>{error}</span>
              <button onClick={() => setError('')}>閉じる</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
