import Link from "next/link";
import yanaka from "../../../data/yanaka.json";

export const metadata = {
  title: "架空鉄道 時刻表 | 谷中日本鉄道",
  description:
    "架空鉄道「谷中日本鉄道株式会社(YNR)」の各路線・特急・急行・普通列車の時刻表ページ。",
  alternates: { canonical: "/yanaka/timetable" },
};

function TimetableCard({ timetable, index }) {
  const typeOf = (t) => timetable.types.find((x) => x.id === t) || {};
  const destMarkOf = (k) => (timetable.destMarks || []).find((d) => d.id === k);
  const cardCode = timetable.code || `TT${String(index + 1).padStart(2, "0")}`;

  return (
    <details className="tt-card">
      <summary className="tt-card-summary">
        <span className="tt-card-code en">{cardCode}</span>
        <span className="tt-card-main">
          <span className="tt-card-line">{timetable.lineName}</span>
          <span className="tt-card-line-en en">{timetable.lineNameEn}</span>
        </span>
        <span className="tt-card-meta">
          <span>{timetable.station}駅 発</span>
          <span>{timetable.direction}</span>
        </span>
        <span className="tt-toggle" aria-hidden="true"></span>
      </summary>

      <div className="tt-card-panel">
        <div className="tt-banner">
          <div className="tt-banner-title">
            <h2>{timetable.lineName} 運転時刻表</h2>
            <div className="en">Timetable of {timetable.lineNameEn}</div>
          </div>
          <div className="tt-banner-dir">
            {timetable.direction}
            {timetable.directionEn && <span className="en">{timetable.directionEn}</span>}
          </div>
        </div>

        <div className="tt-subhead">
          <span className="tt-subhead-station">{timetable.station}駅 発</span>
          <span className="tt-subhead-kind">
            {timetable.kind}
            {timetable.kindEn && <span className="en"> {timetable.kindEn}</span>}
          </span>
        </div>

        <div className="tt-board">
          {timetable.rows.map((row) => (
            <div className="tt-row" key={row.h}>
              <div className="tt-hour en">{row.h}</div>
              <div className="tt-mins">
                {row.d.map((dep, i) => {
                  const ty = typeOf(dep.t);
                  const dm = dep.k ? destMarkOf(dep.k) : null;
                  const mark = dm ? dm.mark : ty.mark;
                  const color = dm?.color || ty.color;
                  return (
                    <span className="tt-min en" key={i} style={{ color }}>
                      {mark && <span className="tt-mark">{mark}</span>}
                      {dep.m}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="tt-legendbox">
          <span className="tt-legendbox-label">凡例 Legend</span>
          <span className="tt-legendbox-items">
            {timetable.types.map((t) => (
              <span className="tt-legendbox-item" key={t.id}>
                <span className="tt-mark" style={{ color: t.color }}>
                  {t.mark || "無印"}
                </span>
                ＝{t.label}（{t.dest}ゆき）
              </span>
            ))}
            {(timetable.destMarks || []).map((d) => (
              <span className="tt-legendbox-item" key={d.id}>
                <span className="tt-mark" style={{ color: d.color }}>
                  {d.mark}
                </span>
                ＝{d.dest}ゆき
              </span>
            ))}
          </span>
        </div>
        <p className="tt-imgnote">{timetable.note}</p>
      </div>
    </details>
  );
}

function PdfTimetableCard({ item }) {
  return (
    <a className="tt-pdf-card" href={item.href} target="_blank" rel="noreferrer">
      <span className="tt-pdf-code en">{item.code}</span>
      <span className="tt-pdf-main">
        <span className="tt-pdf-title">{item.title}</span>
        <span className="tt-pdf-en en">{item.en}</span>
        <span className="tt-pdf-summary">{item.summary}</span>
      </span>
      <span className="tt-pdf-meta">{item.meta}</span>
    </a>
  );
}

export default function YanakaTimetablePage() {
  const timetableGroup = yanaka.timetable;
  const timetables = timetableGroup.items || [timetableGroup];
  const pdfs = timetableGroup.pdfs || [];

  return (
    <>
      <header className="yk-header">
        <div className="station-sign yk-sign">
          <img src={yanaka.page.logo} alt="谷中日本鉄道ロゴマーク" className="yk-logo" />
          <h1>{timetableGroup.title}</h1>
          <div className="romaji en">{timetableGroup.en}</div>
          <span className="fiction-label">{yanaka.label}</span>
          <div className="next">
            <Link href="/yanaka">◀ 谷中日本鉄道トップへもどる</Link>
            <span>YN LINE</span>
          </div>
        </div>
      </header>

      <main className="yk-main">
        <section className="tt-list-section">
          <div className="line-head">
            <span className="line-band" style={{ background: yanaka.color }}></span>
            <h2>駅別時刻表（ダイヤグラム連動）</h2>
            <span className="en-sub en">STATION TIMETABLES</span>
          </div>
          <div style={{ marginBottom: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 10 }}>
            <Link
              href="/yanaka/timetable/tokai"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                padding: "12px 14px",
                borderRadius: 8,
                background: "#fff5ef",
                border: "1px solid #df6721",
                color: "#b4460a",
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <span>YH 東海ライン本線 駅別時刻表 →</span>
              <span style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.85 }}>東京〜静岡〜名古屋〜大阪梅田（278駅）</span>
            </Link>
            <Link
              href="/yanaka/timetable/okumusashi"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                padding: "12px 14px",
                borderRadius: 8,
                background: "#effaf3",
                border: "1px solid #1b7a40",
                color: "#14532d",
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <span>OM 奥武蔵線 駅別時刻表 →</span>
              <span style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.85 }}>横浜〜武蔵村山〜秩父・熊谷（95駅）</span>
            </Link>
            <Link
              href="/yanaka/timetable/matsusato"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                padding: "12px 14px",
                borderRadius: 8,
                background: "#eef3fc",
                border: "1px solid #2e4a8f",
                color: "#1e3a8a",
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <span>MS 松里線 駅別時刻表 →</span>
              <span style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.85 }}>上野〜取手〜水戸〜城里中央（88駅）</span>
            </Link>
            <Link
              href="/yanaka/timetable/hinotama"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                padding: "12px 14px",
                borderRadius: 8,
                background: "#ecfeff",
                border: "1px solid #0b8a8f",
                color: "#0e7490",
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <span>HT 檜多摩線 駅別時刻表 →</span>
              <span style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.85 }}>八王子〜五日市〜神宮寺（16駅）</span>
            </Link>
            <Link
              href="/yanaka/timetable/tohoku"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                padding: "12px 14px",
                borderRadius: 8,
                background: "#eff6ff",
                border: "1px solid #2468b4",
                color: "#1e40af",
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              <span>TH 東北ライン（〜黒磯） 駅別時刻表 →</span>
              <span style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.85 }}>東京・上野〜大宮〜宇都宮〜黒磯</span>
            </Link>
          </div>

          <div className="line-head">
            <span className="line-band" style={{ background: yanaka.color }}></span>
            <h2>路線別ダイヤグラム・従来時刻表</h2>
            <span className="en-sub en">DIAGRAMS &amp; TIMETABLES</span>
          </div>
          <div style={{ marginBottom: 14, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link
              href="/yanaka/diagram"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 14px",
                borderRadius: 6,
                background: "#fff5ef",
                border: "1px solid #df6721",
                color: "#b4460a",
                fontWeight: 700,
                fontSize: 13.5,
                textDecoration: "none",
              }}
            >
              <span>YH 東海ライン本線 ダイヤグラム（列車運行図表）を見る →</span>
            </Link>
            <Link
              href="/yanaka/diagram/okumusashi"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 14px",
                borderRadius: 6,
                background: "#effaf3",
                border: "1px solid #1b7a40",
                color: "#14532d",
                fontWeight: 700,
                fontSize: 13.5,
                textDecoration: "none",
              }}
            >
              <span>OM 谷鉄 奥武蔵線 ダイヤグラム（列車運行図表）を見る →</span>
            </Link>
            <Link
              href="/yanaka/diagram/matsusato"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 14px",
                borderRadius: 6,
                background: "#eef3fc",
                border: "1px solid #2e4a8f",
                color: "#1e3a8a",
                fontWeight: 700,
                fontSize: 13.5,
                textDecoration: "none",
              }}
            >
              <span>MS 谷鉄 松里線 ダイヤグラム（列車運行図表）を見る →</span>
            </Link>
            <Link
              href="/yanaka/diagram/hinotama"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 14px",
                borderRadius: 6,
                background: "#ecfeff",
                border: "1px solid #0b8a8f",
                color: "#0e7490",
                fontWeight: 700,
                fontSize: 13.5,
                textDecoration: "none",
              }}
            >
              <span>HT 谷鉄 檜多摩線 ダイヤグラム（列車運行図表）を見る →</span>
            </Link>
            <Link
              href="/yanaka/diagram/tohoku"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 14px",
                borderRadius: 6,
                background: "#eff6ff",
                border: "1px solid #2468b4",
                color: "#1e40af",
                fontWeight: 700,
                fontSize: 13.5,
                textDecoration: "none",
              }}
            >
              <span>TH 谷鉄 東北ライン（〜黒磯） ダイヤグラムを見る →</span>
            </Link>
          </div>
          {pdfs.length > 0 && (
            <div className="tt-pdf-list">
              {pdfs.map((item) => (
                <PdfTimetableCard item={item} key={item.id} />
              ))}
            </div>
          )}
          <div className="tt-list">
            {timetables.map((timetable, index) => (
              <TimetableCard timetable={timetable} index={index} key={timetable.id || timetable.lineName} />
            ))}
          </div>
        </section>
      </main>

      <footer>
        谷中日本鉄道株式会社(YNR)は架空の鉄道会社です。実在の鉄道会社・団体とは一切関係ありません。© YANAKA JAPAN RAILWAY (RAIL SIGN NEWS)
      </footer>
    </>
  );
}
