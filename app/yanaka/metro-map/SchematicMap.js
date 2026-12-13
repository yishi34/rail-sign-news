'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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
import styles from './map.module.css';

const MAX_PNG_PIXELS = 16_000_000;
const V_ROTATE_CHARS = {
  'ー': '｜',
  '−': '｜',
  '-': '｜',
  '（': '︵',
  '）': '︶',
  '〈': '︿',
  '〉': '﹀',
};

export default function SchematicMap({ diagram }) {
  const {
    routes,
    externalRoutes = [],
    externalThroughLines = [],
    faintExternalLines = [],
    routeBadges = [],
    stations,
    sheet,
    totalStops,
  } = diagram;

  const svgRef = useRef(null);
  const groupRef = useRef(null);
  const zoomRef = useRef(null);
  const viewportRef = useRef(null);

  const [active, setActive] = useState(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [legendOpen, setLegendOpen] = useState(false);
  const [zoomPct, setZoomPct] = useState(100);

  const allRoutes = useMemo(() => [...routes, ...externalRoutes], [routes, externalRoutes]);
  const routesById = useMemo(() => new Map(allRoutes.map((r) => [r.id, r])), [allRoutes]);

  const trimmedQuery = query.trim();
  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    const q = trimmedQuery.toLowerCase();
    return stations
      .filter((s) => s.names.some((n) => n.trim().toLowerCase().includes(q)))
      .slice(0, 12);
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
      .scaleExtent([0.65, 24])
      .clickDistance(4)
      .wheelDelta(calcWheelDelta)
      .on('zoom', (event) => {
        select(groupRef.current).attr('transform', event.transform);
        setZoomPct(Math.round(event.transform.k * 100));
      });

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

  function focusStation(station, k = 4.2) {
    if (!zoomRef.current) return;
    setSelected(station.id);
    setQuery('');
    setLegendOpen(false);
    select(svgRef.current).call(
      zoomRef.current.transform,
      zoomIdentity.translate(sheet.width / 2 - station.x * k, sheet.height / 2 - station.y * k).scale(k)
    );
  }

  function focusCenter() {
    const hub = stations.find((s) => s.id === '谷鉄東京') || stations[0];
    if (!hub || !zoomRef.current) return;
    const k = 2.8;
    select(svgRef.current).call(
      zoomRef.current.transform,
      zoomIdentity.translate(sheet.width / 2 - hub.x * k, sheet.height / 2 - hub.y * k).scale(k)
    );
  }

  function makeSVG() {
    const copy = svgRef.current.cloneNode(true);
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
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
        save(blob, 'yanaka-metropolitan-network.svg');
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
      save(png, 'yanaka-metropolitan-network.png');
    } catch {
      setError('画像を保存できませんでした。もう一度お試しください。');
    } finally {
      if (url) URL.revokeObjectURL(url);
      setBusy(false);
    }
  }

  const chosen = stations.find((s) => s.id === selected);
  const colStep = Math.floor((sheet.width - 200) / 9);
  const orderedStations = useMemo(
    () => [...stations.filter((s) => !s.isMajorPill), ...stations.filter((s) => !!s.isMajorPill)],
    [stations]
  );

  return (
    <main className={styles.app}>
      <header className={styles.toolbar}>
        <Link href="/yanaka/routemap" className={styles.icon} title="路線図一覧へ" aria-label="路線図一覧へ">
          <ArrowLeft size={20} />
        </Link>
        <div className={styles.title}>
          <strong>首都圏路線図</strong>
          <span>谷中日本鉄道（{routes.length}路線・{totalStops}駅）</span>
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
                    <small>{s.routes.map((id) => routesById.get(id)?.name).filter(Boolean).join('・')}</small>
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
            全{routes.length}路線を表示（{totalStops}駅）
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
              <span>{r.name}</span>
              <small>{r.stops.length}駅</small>
            </button>
          ))}
          <p className={styles.note}>
            空想鉄道 No.522953 準拠。熱海・軽井沢・草津温泉・黒磯・水戸・多古町までを1枚の東京近郊路線図として構成しています。マウスホイールで拡大縮小・ドラッグで移動できます。
          </p>
          <div className={styles.links}>
            <Link href="/yanaka/national-map" className={styles.other}>
              全国路線図を見る
            </Link>
            <Link href="/yanaka/map-3d" className={styles.other}>
              3D路線図を見る
            </Link>
            <Link href="/yanaka/routemap" className={styles.other}>
              路線別路線図一覧
            </Link>
          </div>
        </aside>

        <section className={styles.viewport} ref={viewportRef} aria-label="首都圏路線図">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${sheet.width} ${sheet.height}`}
            className={styles.svg}
            role="img"
            aria-label={`谷中日本鉄道 東京近郊${routes.length}路線 延べ${totalStops}駅の首都圏路線図`}
          >
            <title>谷中日本鉄道 東京近郊路線図</title>
            <g
              ref={groupRef}
              data-map-content=""
              textRendering="geometricPrecision"
              fontFamily='Arial, "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif'
            >
              <rect width={sheet.width} height={sheet.height} fill="#ffffff" />
              <rect
                x="32"
                y="28"
                width={sheet.width - 64}
                height={sheet.height - 56}
                rx="12"
                fill="none"
                stroke="#18804a"
                strokeWidth="7"
              />

              {/* 上部ヘッダー帯 */}
              <rect x="36" y="32" width={sheet.width - 72} height="220" fill="#f6faf8" />
              <line x1="36" y1="252" x2={sheet.width - 36} y2="252" stroke="#18804a" strokeWidth="5" />
              <rect x="96" y="66" width="22" height="150" fill="#e5b92b" />
              <rect x="128" y="66" width="22" height="150" fill="#18804a" />
              <text x="178" y="142" fontSize="92" fontWeight="800" fill="#152226" letterSpacing="2.5">
                谷中日本鉄道　東京近郊路線図
              </text>
              <text x="180" y="202" fontSize="34" fontWeight="600" fill="#4f6066" letterSpacing="1">
                YANAKA JAPAN RAILWAY — GREATER TOKYO SUBURBAN NETWORK ({routes.length} LINES · {totalStops} STATIONS)
              </text>

              {/* 右上記号凡例 */}
              <g transform={`translate(${sheet.width - 2780}, 140)`}>
                <rect x="0" y="-24" width="132" height="48" rx="10" fill="#222629" />
                <text x="66" y="0" textAnchor="middle" dominantBaseline="central" fontSize="25" fontWeight="800" fill="#ffffff">
                  主要駅
                </text>
                <text x="154" y="2" dominantBaseline="central" fontSize="30" fontWeight="700" fill="#243239">
                  乗換・主要駅
                </text>

                <circle cx="430" cy="0" r="11" fill="#ffffff" stroke="#222629" strokeWidth="4.5" />
                <text x="456" y="2" dominantBaseline="central" fontSize="30" fontWeight="700" fill="#243239">
                  一般駅
                </text>

                <rect x="625" y="-25" width="118" height="50" rx="11" fill="#222629" stroke="#0072bc" strokeWidth="6" />
                <text x="684" y="0" textAnchor="middle" dominantBaseline="central" fontSize="24" fontWeight="800" fill="#ffffff">
                  乗換
                </text>
                <text x="764" y="2" dominantBaseline="central" fontSize="30" fontWeight="700" fill="#0072bc">
                  他社線乗換（クリックで詳細）
                </text>

                <line x1="1265" y1="0" x2="1365" y2="0" stroke="#e60012" strokeWidth="13" strokeDasharray="22 14" />
                <polygon points="1360,-14 1392,0 1360,14" fill="#e60012" />
                <text x="1410" y="2" dominantBaseline="central" fontSize="30" fontWeight="700" fill="#243239">
                  他社線直通
                </text>
              </g>

              {/* 薄い他社連絡ルート（東武野田線等） */}
              {faintExternalLines.map((f) => {
                const pts = f.path.map((p) => p.join(',')).join(' ');
                const { x: bx, y: by, w: bw, h: bh } = f.badgeBox;
                return (
                  <g key={f.id} data-faint-id={f.id} opacity={active ? 0.14 : 0.48}>
                    <polyline
                      points={pts}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="22"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    <polyline
                      points={pts}
                      fill="none"
                      stroke={f.color}
                      strokeWidth="13"
                      strokeDasharray="22 10"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    <rect x={bx} y={by} width={bw} height={bh} rx="8" fill="#ffffff" stroke={f.color} strokeWidth="3" />
                    <text
                      x={bx + bw / 2}
                      y={by + bh / 2 + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="22"
                      fontWeight="700"
                      fill={f.color}
                    >
                      {f.label}
                    </text>
                    <title>{f.name}</title>
                  </g>
                );
              })}

              {/* 他社線直通破線矢印＋案内バッジ */}
              {externalThroughLines.map((t) => {
                const pts = t.path.map((p) => p.join(',')).join(' ');
                const end = t.path[t.path.length - 1];
                const prev = t.path[t.path.length - 2];
                const angle = ((Math.atan2(end[1] - prev[1], end[0] - prev[0]) * 180) / Math.PI).toFixed(2);
                const endX = end[0].toFixed(1);
                const endY = end[1].toFixed(1);
                const { x: bx, y: by, w: bw, h: bh } = t.badgeBox;
                return (
                  <g key={t.id} data-through-id={t.id} opacity={active && active !== t.routeId ? 0.12 : 1}>
                    <polyline points={pts} fill="none" stroke="#ffffff" strokeWidth="32" strokeLinecap="round" />
                    <polyline
                      points={pts}
                      fill="none"
                      stroke={t.color}
                      strokeWidth="18"
                      strokeDasharray="30 16"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="-6,-20 34,0 -6,20 4,0"
                      transform={`translate(${endX}, ${endY}) rotate(${angle})`}
                      fill={t.color}
                      stroke="#ffffff"
                      strokeWidth="5"
                      paintOrder="stroke"
                    />
                    <rect x={bx} y={by} width={bw} height={bh} rx="9" fill="#ffffff" stroke={t.color} strokeWidth="4.5" />
                    <text
                      x={bx + bw / 2}
                      y={by + bh / 2 + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="25"
                      fontWeight="800"
                      fill={t.color}
                    >
                      {t.label}
                    </text>
                    <title>{t.name}</title>
                  </g>
                );
              })}

              {/* 路線パス（他社線東急東谷線＋谷鉄26路線・路面電車は白破線芯入り） */}
              {[...externalRoutes, ...routes].map((r) => {
                const pts = r.path.map((p) => p.join(',')).join(' ');
                return (
                  <g key={r.id} data-route-id={r.id} opacity={active && active !== r.id ? 0.12 : 1}>
                    <polyline
                      points={pts}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="37"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    <polyline
                      points={pts}
                      fill="none"
                      stroke={r.color}
                      strokeWidth="28"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    {r.isTram && (
                      <polyline
                        points={pts}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="9"
                        strokeDasharray="14 14"
                        strokeLinejoin="round"
                        strokeLinecap="butt"
                      />
                    )}
                  </g>
                );
              })}

              {/* 路線記号付きカラー路線名バッジ */}
              {routeBadges.map((b) => {
                const x = b.cx - b.w / 2;
                const y = b.cy - b.h / 2;
                const isTramBadge = routesById.get(b.id)?.isTram;
                const labelText = isTramBadge ? `${b.name} (路面)` : b.name;
                return (
                  <g
                    key={b.id}
                    data-badge-route={b.id}
                    opacity={active && active !== b.id ? 0.14 : 1}
                    style={{ cursor: b.id.startsWith('tokyu') ? 'default' : 'pointer' }}
                    onClick={() => {
                      if (!b.id.startsWith('tokyu')) {
                        setActive(active === b.id ? null : b.id);
                        setSelected(null);
                      }
                    }}
                  >
                    <rect x={x} y={y} width={b.w} height={b.h} rx="10" fill={b.color} stroke="#ffffff" strokeWidth="4.5" />
                    {b.code ? (
                      <>
                        <rect x={x + 8} y={y + 8} width="64" height={b.h - 16} rx="6" fill="#ffffff" />
                        <text
                          x={x + 40}
                          y={b.cy + 1}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="22"
                          fontWeight="800"
                          fill={b.color}
                        >
                          {b.code}
                        </text>
                        <text
                          x={x + 84}
                          y={b.cy + 1}
                          dominantBaseline="central"
                          fontSize="27"
                          fontWeight="800"
                          fill="#ffffff"
                          letterSpacing="0.8"
                        >
                          {labelText}
                        </text>
                      </>
                    ) : (
                      <text
                        x={b.cx}
                        y={b.cy + 1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="27"
                        fontWeight="800"
                        fill="#ffffff"
                        letterSpacing="0.8"
                      >
                        {labelText}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* 駅（一般駅＋主要黒カプセル駅） */}
              {orderedStations.map((s) => (
                <g
                  key={s.id}
                  data-pill={s.pill ? '1' : '0'}
                  className={styles.stationNode}
                  opacity={active && !s.routes.includes(active) ? 0.14 : 1}
                  onClick={() => setSelected(s.id)}
                >
                  {s.pill ? (
                    (() => {
                      const { cx, cy, w: pw, h: ph, vertical, fontSize, mainName, subName } = s.pill;
                      const x = cx - pw / 2;
                      const y = cy - ph / 2;
                      return (
                        <>
                          {s.externalTransfers?.length > 0 && (
                            <rect
                              x={x - 4}
                              y={y - 4}
                              width={pw + 8}
                              height={ph + 8}
                              rx="14"
                              fill="none"
                              stroke="#0072bc"
                              strokeWidth="5.5"
                            />
                          )}
                          <rect x={x} y={y} width={pw} height={ph} rx="11" fill="#222629" stroke="#ffffff" strokeWidth="3.5" />
                          {subName ? (
                            <>
                              <text
                                x={cx}
                                y={cy - 8}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fontSize={fontSize}
                                fontWeight="800"
                                fill="#ffffff"
                                letterSpacing="1.5"
                              >
                                {mainName}
                              </text>
                              <text
                                x={cx}
                                y={cy + 15}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fontSize="12.5"
                                fontWeight="700"
                                fill="#d8e3e6"
                              >
                                {subName}
                              </text>
                            </>
                          ) : vertical ? (
                            (() => {
                              const chars = [...s.name].map((ch) => V_ROTATE_CHARS[ch] || ch);
                              const step = fontSize * 1.06;
                              const startY = cy - ((chars.length - 1) * step) / 2;
                              return (
                                <text
                                  x={cx}
                                  y={cy}
                                  textAnchor="middle"
                                  dominantBaseline="central"
                                  fontSize={fontSize}
                                  fontWeight="800"
                                  fill="#ffffff"
                                >
                                  {chars.map((ch, idx) => (
                                    <tspan key={idx} x={cx} y={(startY + idx * step).toFixed(1)}>
                                      {ch}
                                    </tspan>
                                  ))}
                                </text>
                              );
                            })()
                          ) : (
                            <text
                              x={cx}
                              y={cy + 1}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize={fontSize}
                              fontWeight="800"
                              fill="#ffffff"
                              letterSpacing="1"
                            >
                              {s.name}
                            </text>
                          )}
                        </>
                      );
                    })()
                  ) : (
                    <>
                      {s.externalTransfers?.length > 0 && (
                        <circle cx={s.x} cy={s.y} r="17" fill="none" stroke="#0072bc" strokeWidth="4" />
                      )}
                      {s.platforms.map((p, i) => (
                        <circle
                          key={i}
                          cx={p.x}
                          cy={p.y}
                          r="9.5"
                          fill="#ffffff"
                          stroke={routesById.get(p.route)?.color || '#222629'}
                          strokeWidth="4"
                        />
                      ))}
                      <text
                        x={s.label.x}
                        y={s.label.y}
                        textAnchor={s.label.anchor}
                        dominantBaseline="central"
                        writingMode={s.label.vertical ? 'vertical-rl' : undefined}
                        fontSize={s.label.size}
                        fontWeight="700"
                        fill="#182428"
                        stroke="#ffffff"
                        strokeWidth="8"
                        paintOrder="stroke"
                        strokeLinejoin="round"
                      >
                        {s.name}
                      </text>
                    </>
                  )}
                  {selected === s.id && (
                    <circle data-selection="" cx={s.x} cy={s.y} r="44" fill="none" stroke="#ec562c" strokeWidth="8" />
                  )}
                  <title>
                    {`${s.names.join(' / ')}: ${s.routes.map((id) => routesById.get(id)?.name).filter(Boolean).join('・')}${
                      s.externalTransfers?.length ? ` ｜ 他社線乗換: ${s.externalTransfers.join('・')}` : ''
                    }`}
                  </title>
                </g>
              ))}

              {/* 下部路線一覧フッター (9列×3行) */}
              <rect x="36" y="7090" width={sheet.width - 72} height="278" fill="#f6faf8" />
              <line x1="36" y1="7090" x2={sheet.width - 36} y2="7090" stroke="#cbd6d8" strokeWidth="4" />
              {allRoutes.map((r, i) => {
                const gx = 100 + (i % 9) * colStep;
                const gy = 7146 + Math.floor(i / 9) * 76;
                const note = r.partialNote || (r.isTram ? '路面電車' : '');
                return (
                  <g key={r.id} transform={`translate(${gx}, ${gy})`}>
                    <rect x="0" y="-15" width="54" height="30" rx="5" fill={r.color} />
                    {r.code && (
                      <text x="27" y="1" textAnchor="middle" dominantBaseline="central" fontSize="16.5" fontWeight="800" fill="#ffffff">
                        {r.code}
                      </text>
                    )}
                    <text x="66" y="2" dominantBaseline="central" fontSize="24" fontWeight="700" fill="#1e2c30">
                      {r.name}
                      {note ? `（${note}）` : ''}
                    </text>
                  </g>
                );
              })}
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
              className={styles.zoomBadge}
              title="倍率をリセット（全体を表示）"
              aria-label={`現在倍率 ${zoomPct}%・全体を表示`}
              onClick={reset}
            >
              {zoomPct}%
            </button>
            <button type="button" title="都心を表示" aria-label="都心を表示" onClick={focusCenter}>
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
              <span>{chosen.routes.map((id) => routesById.get(id)?.name).filter(Boolean).join('・')}</span>
              {chosen.externalTransfers?.length > 0 && (
                <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #e2eaec' }}>
                  <strong style={{ fontSize: 12, color: '#0072bc', display: 'block', marginBottom: 2 }}>他社線乗換</strong>
                  <span style={{ fontSize: 12, color: '#243239' }}>{chosen.externalTransfers.join('・')}</span>
                </div>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
