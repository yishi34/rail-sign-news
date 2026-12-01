import Link from "next/link";
import yanaka from "../../../data/yanaka.json";
import Downloads from "./Downloads";

export const metadata = {
  title: "架空鉄道 路線図一覧 | 谷中日本鉄道",
  description:
    "架空鉄道「谷中日本鉄道株式会社(YNR)」の全国路線図・首都圏路線図・3D路線図・路線別停車駅案内の一覧ページ。",
  alternates: { canonical: "/yanaka/routemap" },
};

// レイアウト定数
const X0 = 104; // 左の余白(種別ラベル用)
const GAP = 96; // 駅の間隔
const TIER_Y0 = 64; // 一番上の段(最優等種別)のy
const TIER_STEP = 40; // 段と段の間隔
const NAME_CH = 17; // 駅名1文字ぶんの高さ
const SUB_GAP = 10; // 駅名と副駅名のあいだ
const SUB_LH = 13; // 副駅名1行ぶんの高さ
const TR_GAP = 18; // 駅名の最後の文字と乗換表記のあいだ(約1文字ぶん)
const TR_LH = 13; // 乗換表記の行の高さ

const BRANCH_NAME_GAP = 20; // 本線の駅名の下端から支線の線までの余白
const BRANCH_CORNER_R = 16; // 支線の曲がり角の丸み(カーブ)

const TRAM_LEFT = 72;
const TRAM_GAP = 124;
const TRAM_LINE_Y = 76;
const TRAM_NAME_Y = 98;
const TRAM_NAME_CH = 16;
const TRAM_TR_GAP = 16;
const TRAM_TR_LH = 12;

const LINE_GROUPS = [
  {
    title: "幹線ライン",
    en: "MAIN LINES",
    ids: ["tokai", "tokai-sunzu", "tokai-tokai", "tokai-kansai", "sanyo", "kyushu", "setouchi", "tohoku"],
  },
  {
    title: "支線・直通連絡",
    en: "BRANCH & THROUGH SERVICES",
    ids: ["tohoku-yamagata", "tono", "zushi-hayama", "meifu", "osaka", "oora", "wakayama"],
  },
  {
    title: "首都圏エリア",
    en: "METRO AREA",
    ids: ["yanaka-line", "rinkai", "asano", "gotanda", "oimachi", "sagami-tanzawa", "okumusashi", "musashi", "tama", "hachioji", "hinotama", "musashi-loop", "yamanote-west", "yoto", "tako-branch", "moriya", "takasaki", "matsusato"],
  },
  {
    title: "モノレール",
    en: "MONORAIL",
    ids: ["bay-monorail"],
  },
  {
    title: "広域・観光路線",
    en: "REGIONAL & SCENIC LINES",
    ids: ["toyama", "nagano", "gatama", "hamasaki", "kitadake-climb", "tsuyama", "oita", "takachiho-aso-trolley"],
  },
];

function groupLines(lines) {
  const byId = new Map(lines.map((line) => [line.id, line]));
  const used = new Set();
  const groups = LINE_GROUPS.map((group) => {
    const groupedLines = group.ids
      .map((id) => {
        const line = byId.get(id);
        if (line) used.add(id);
        return line;
      })
      .filter(Boolean);
    return { ...group, lines: groupedLines };
  }).filter((group) => group.lines.length > 0);
  const others = lines.filter((line) => !used.has(line.id));
  return others.length
    ? [...groups, { title: "その他", en: "OTHER LINES", lines: others }]
    : groups;
}

// 種別(types)は rank の大きい順=上の段。stop条件: 駅の rank >= 種別の rank
function RouteSvg({ line }) {
  const { types, stations, branches } = line;
  const hasBranch = branches && branches.length > 0;
  const n = stations.length;
  const gap = line.stationGap || GAP;
  // 種別ラベル(急行/特急アルプス等)が長い場合、線の開始位置を右へずらして駅と重ならないようにする
  const labelMaxLen = Math.max(...types.map((t) => t.label.length));
  const leftBase = Math.max(X0, labelMaxLen * 15 + 40);
  const xAt = (i) => leftBase + i * gap;
  const tierY = (i) => TIER_Y0 + i * TIER_STEP;
  const bottomIndex = types.length - 1;
  const bottomY = tierY(bottomIndex);
  const nameTop = bottomY + 14;
  const maxRank = Math.max(...types.map((t) => t.rank));
  // 各駅の、駅名+乗換表記をふくめた下端までの深さ(駅名の長さに追従)
  const stationDepth = (s) => {
    const nameDepth = s.name.length * NAME_CH;
    const subDepth = s.subName ? SUB_GAP + SUB_LH : 0;
    const transferDepth = s.transfer ? TR_GAP + s.transfer.length * TR_LH : 0;
    return nameDepth + subDepth + transferDepth;
  };
  const maxMainDepth = Math.max(...stations.map(stationDepth));
  const CONT_W = line.continuesTo ? 210 : 0; // 「この先へ続く」表示ぶんの余白
  // 支線の配置情報(分岐駅の次駅との中間で下へ折れ、本線駅名の下を右へのびる)
  const branchInfos = (branches || []).map((b) => {
    const fromIndex = stations.findIndex((s) => s.name === b.from);
    const fromX = xAt(fromIndex);
    const midX = fromX + gap / 2;
    const bx = (j) => fromX + (j + 1) * gap;
    const lastBx = bx(b.stations.length - 1);
    return { b, fromIndex, fromX, midX, bx, lastBx };
  });
  // 支線が右にのびる場合、本線より右に出る分の幅も確保する
  const branchExtra = branchInfos.reduce(
    (max, bi) => Math.max(max, bi.lastBx - (leftBase + (n - 1) * gap)),
    0
  );
  const width = leftBase + (n - 1) * gap + 48 + CONT_W + branchExtra;
  // 支線が走る区間にかかる本線駅の名前の深さだけで高さを決める(左の長い駅名に引っぱられて下がりすぎないように)
  const branchSpanDepth = branchInfos.reduce((max, bi) => {
    const d = stations.reduce((m, s, i) => {
      const x = xAt(i);
      return x >= bi.fromX - gap / 2 && x <= bi.lastBx + gap / 2
        ? Math.max(m, stationDepth(s))
        : m;
    }, 0);
    return Math.max(max, d);
  }, 0);
  // 支線の本線(普通)駅名の下を走らせる
  const maxBranchNameLen = branchInfos.reduce(
    (m, bi) => Math.max(m, ...bi.b.stations.map((s) => s.name.length)),
    0
  );
  const branchBaseLineY = nameTop + branchSpanDepth + BRANCH_NAME_GAP;
  const branchRowGap = Math.max(56, maxBranchNameLen * NAME_CH + 36);
  const branchRows = branchInfos.map((bi, index) => ({
    ...bi,
    lineY: branchBaseLineY + index * branchRowGap,
  }));
  const lastBranchLineY = hasBranch
    ? branchBaseLineY + (branchRows.length - 1) * branchRowGap
    : branchBaseLineY;
  const branchBandDepth = hasBranch
    ? lastBranchLineY - nameTop + maxBranchNameLen * NAME_CH + 28
    : 0;
  const height =
    nameTop + Math.max(maxMainDepth, branchBandDepth, line.continuesFrom ? 90 : 0) + 16;
  const firstX = xAt(0);
  const lastX = xAt(n - 1);
  const branchColor = types[types.length - 1].color; // 各駅停車のみ=普通色

  // その駅が停まる一番上の段(=types で最初に rank が条件を満たすindex)
  const topTierIndex = (s) => types.findIndex((t) => s.rank >= t.rank);

  // 「この先へ続く」: 終点(普通=下段)の丸の外側から、灰色の細い水平線を伸ばし、つづく路線名を添える
  const cont = line.continuesTo;
  // 「ここまで続いてくる」: 始点(下段)の外側から左へ灰色の細線を伸ばし、続いてくる路線名を添える
  const contFrom = line.continuesFrom;
  const BOTTOM_R = 6; // 下段(普通)の駅マークの半径(この外側から線を出す)
  // 斜め線の先端に置く水平テキストが左にはみ出すぶん、描画領域を左へ広げる(駅位置は動かさない)
  const minX = contFrom ? -76 : 0;

  return (
    <svg
      className="rm-svg"
      id={`rm-svg-${line.id}`}
      viewBox={`${minX} 0 ${width - minX} ${height}`}
      width={width - minX}
      height={height}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${line.name} 路線図`}
    >
      {/* 支線: 分岐駅の少し先で本線の下にもぐり、カーブで下へ降りて右へのびる(各駅停車のみ)。
          本線・駅名より先に描いて、分岐部を本線の帯の下に隠す */}
      {branchRows.map(({ b, fromX, midX, bx, lastBx, lineY }) => {
        const R = BRANCH_CORNER_R;
        const d =
          `M ${fromX} ${bottomY}` +
          ` L ${midX - R} ${bottomY}` +
          ` Q ${midX} ${bottomY} ${midX} ${bottomY + R}` +
          ` L ${midX} ${lineY - R}` +
          ` Q ${midX} ${lineY} ${midX + R} ${lineY}` +
          ` L ${lastBx} ${lineY}`;
        return (
          <g key={b.id}>
            <path
              d={d}
              fill="none"
              stroke={branchColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 支線名ラベル */}
            <text x={fromX - 10} y={lineY + 5} className="rm-tier" fill={branchColor} textAnchor="end">{b.name}</text>
            {b.stations.map((bs, j) => (
              <g key={bs.name}>
                <circle cx={bx(j)} cy={lineY} r="6" fill="#fff" stroke={branchColor} strokeWidth="3" />
                <text x={bx(j)} y={lineY + 12} className="rm-name" writingMode="vertical-rl" textAnchor="start">
                  {bs.name}
                </text>
              </g>
            ))}
          </g>
        );
      })}

      {/* 各段: ラベル + 横線(その種別が走る線) */}
      {types.map((t, ti) => (
        <g key={t.id}>
          <text x="20" y={tierY(ti) + 5} className="rm-tier" fill={t.color}>{t.label}</text>
          <line
            x1={firstX}
            y1={tierY(ti)}
            x2={lastX}
            y2={tierY(ti)}
            stroke={t.color}
            strokeWidth={ti === bottomIndex ? 10 : 8}
            strokeLinecap="round"
          />
        </g>
      ))}

      {stations.map((s, i) => {
        const x = xAt(i);
        const topI = topTierIndex(s);
        const nameDepth = s.name.length * NAME_CH;
        const transferTop = nameTop + nameDepth + (s.subName ? SUB_GAP + SUB_LH : 0) + TR_GAP;
        return (
          <g key={`${s.name}-${i}`}>
            {/* 停車する段どうしを縦線でつなぐ(上端の段→一番下の段) */}
            {topI < bottomIndex && (
              <line x1={x} y1={tierY(topI)} x2={x} y2={bottomY} stroke="#c2c6c9" strokeWidth="3" />
            )}
            {/* その駅に停まる種別の段すべてに駅マーク */}
            {types.map((t, ti) =>
              s.rank >= t.rank ? (
                <circle
                  key={t.id}
                  cx={x}
                  cy={tierY(ti)}
                  r={ti === bottomIndex ? 6 : 8}
                  fill="#fff"
                  stroke={t.color}
                  strokeWidth={ti === bottomIndex ? 3 : 3.5}
                />
              ) : null
            )}
            {/* 駅名(縦書き)。最優等種別が停まる駅は太字 */}
            <text
              x={x}
              y={nameTop}
              className={s.rank === maxRank ? "rm-name rm-name-exp" : "rm-name"}
              writingMode="vertical-rl"
              textAnchor="start"
            >
              {s.name}
            </text>
            {s.subName && (
              <text
                x={x}
                y={nameTop + nameDepth + SUB_GAP}
                className="rm-subname"
                textAnchor="middle"
              >
                （{s.subName}）
              </text>
            )}
            {/* 乗換路線(駅名の下に小さく)。駅間を広くして文字どうしの重なりを避ける */}
            {s.transfer &&
              s.transfer.map((tr, j) => (
                <text
                  key={j}
                  x={x}
                  y={transferTop + j * TR_LH}
                  className="rm-transfer"
                  textAnchor="middle"
                >
                  {tr}
                </text>
              ))}
          </g>
        );
      })}

      {/* この先へ続く(上段の丸の外側から、灰色の細い水平線を伸ばし、つづく路線名を添える) */}
      {cont && (
        <g>
          <line
            x1={lastX + BOTTOM_R + 3}
            y1={bottomY}
            x2={lastX + 84}
            y2={bottomY}
            stroke="#9aa0a4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text x={lastX + 92} y={bottomY - 3} className="rm-cont">{cont.name}</text>
          <text x={lastX + 92} y={bottomY + 14} className="rm-cont-sub">（{cont.area}）へ続く</text>
        </g>
      )}

      {/* ここまで続いてくる(始点の丸から左下45度へ灰色の斜め線。その先端に路線名を水平で添える) */}
      {contFrom && (
        <g>
          <line
            x1={firstX - BOTTOM_R}
            y1={bottomY + BOTTOM_R}
            x2={firstX - 55}
            y2={bottomY + 55}
            stroke="#9aa0a4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text x={firstX - 59} y={bottomY + 51} className="rm-cont" textAnchor="end">{contFrom.name}</text>
          <text x={firstX - 59} y={bottomY + 66} className="rm-cont-sub" textAnchor="end">（{contFrom.area}）から続く</text>
        </g>
      )}
    </svg>
  );
}

// 環状線(shape:"loop")用。駅を横楕円にぐるっと並べ、駅名を外側に水平で添える(山手線スタイル)
function LoopSvg({ line }) {
  const { types, stations } = line;
  const color = types[types.length - 1].color; // 環状=各駅停車の色
  const maxRank = Math.max(1, ...stations.map((s) => s.rank || 1));
  const n = stations.length;
  const rx = 360; // 横半径(横楕円なので rx > ry)
  const ry = 232; // 縦半径
  const MX = 132; // 左右の駅名ぶんの余白
  const MY = 64; // 上下の駅名ぶんの余白
  const cx = rx + MX;
  const cy = ry + MY;
  const width = 2 * cx;
  const height = 2 * cy;
  // 左(府中)から時計回り(上→右→下→左)に配置
  const angleAt = (i) => Math.PI + (i * 2 * Math.PI) / n;

  return (
    <svg
      className="rm-svg"
      id={`rm-svg-${line.id}`}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${line.name} 路線図`}
    >
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth="10" />
      {/* 中央に路線名 */}
      <text x={cx} y={cy - 4} textAnchor="middle" className="rm-loop-title">{line.name}</text>
      <text x={cx} y={cy + 18} textAnchor="middle" className="rm-loop-sub en">{line.nameEn}</text>

      {stations.map((s, i) => {
        const a = angleAt(i);
        const x = cx + rx * Math.cos(a);
        const y = cy + ry * Math.sin(a);
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const major = (s.rank || 1) >= maxRank;
        const lx = x + ca * 14;
        const ly = y + sa * 14;
        const anchor = ca > 0.25 ? "start" : ca < -0.25 ? "end" : "middle";
        const dy = sa > 0.25 ? 12 : sa < -0.25 ? -3 : 4;
        return (
          <g key={`${s.name}-${i}`}>
            <circle
              cx={x}
              cy={y}
              r={major ? 7 : 5}
              fill="#fff"
              stroke={color}
              strokeWidth={major ? 3.5 : 3}
            />
            <text
              x={lx}
              y={ly + dy}
              textAnchor={anchor}
              className={major ? "rm-loop-name major" : "rm-loop-name"}
            >
              {s.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function TramSvg({ line }) {
  const { stations } = line;
  const color = line.color || line.types[line.types.length - 1].color;
  const lastIndex = stations.length - 1;
  const xAt = (index) => TRAM_LEFT + index * TRAM_GAP;
  const width = xAt(lastIndex) + 80;
  const maxDepth = Math.max(
    ...stations.map((station) => {
      const transferCount = station.transfer ? station.transfer.length : 0;
      return station.name.length * TRAM_NAME_CH + (transferCount ? TRAM_TR_GAP + transferCount * TRAM_TR_LH : 0);
    })
  );
  const height = TRAM_NAME_Y + maxDepth + 28;
  const firstX = xAt(0);
  const lastX = xAt(lastIndex);

  return (
    <svg
      className="rm-svg"
      id={`rm-svg-${line.id}`}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${line.name} 路線図`}
    >
      <line
        x1={firstX}
        y1={TRAM_LINE_Y}
        x2={lastX}
        y2={TRAM_LINE_Y}
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
      />

      {stations.map((station, index) => {
        const x = xAt(index);
        return (
          <g key={`${station.name}-${index}`}>
            <circle cx={x} cy={TRAM_LINE_Y} r="6" fill="#fff" stroke={color} strokeWidth="3" />
            <text x={x} y={TRAM_NAME_Y} className="rm-name" writingMode="vertical-rl" textAnchor="start">
              {station.name}
            </text>
            {station.transfer &&
              station.transfer.map((transfer, transferIndex) => (
                <text
                  key={transfer}
                  x={x}
                  y={TRAM_NAME_Y + station.name.length * TRAM_NAME_CH + TRAM_TR_GAP + transferIndex * TRAM_TR_LH}
                  className="rm-transfer"
                  textAnchor="middle"
                >
                  {transfer}
                </text>
              ))}
          </g>
        );
      })}
    </svg>
  );
}

function DistanceNote({ line }) {
  const branchDistances = (line.branches || []).filter((branch) => branch.distanceKm);
  if (!line.distanceKm && branchDistances.length === 0) return null;

  const formatKm = (value) => Number(value).toFixed(1);
  const parts = [];
  if (line.distanceKm) parts.push(`${line.distanceLabel || "本線"} 約${formatKm(line.distanceKm)}km`);
  branchDistances.forEach((branch) => parts.push(`${branch.name} 約${formatKm(branch.distanceKm)}km`));

  return <span className="rm-note">営業距離: {parts.join(" / ")}</span>;
}

export default function YanakaRouteMapPage() {
  const rm = yanaka.routemap;
  const lineGroups = groupLines(rm.lines);

  return (
    <>
      <header className="yk-header">
        <div className="station-sign yk-sign">
          <img src={yanaka.page.logo} alt="谷中日本鉄道ロゴマーク" className="yk-logo" />
          <h1>路線図</h1>
          <div className="romaji en">ROUTE MAP</div>
          <span className="fiction-label">{yanaka.label}</span>
          <div className="next">
            <Link href="/yanaka">◀ 谷中日本鉄道トップへもどる</Link>
            <span>YN LINE</span>
          </div>
        </div>
      </header>

      <main className="yk-main">
        <section>
          <div className="rm-group">
            <div className="rm-group-head">
              <h2>首都圏路線図</h2>
              <span className="en">METRO ROUTE MAP</span>
            </div>
            <details className="rm-card" open>
              <summary className="rm-card-summary">
                <span className="rm-line-band"></span>
                <span className="rm-card-title">
                  <span className="rm-line-title">谷鉄 首都圏路線図</span>
                  <span className="rm-line-en en">METROPOLITAN ROUTE MAP (25 LINES)</span>
                </span>
                <span className="rm-toggle" aria-hidden="true"></span>
              </summary>
              <div className="rm-card-body">
                <div className="rm-legend">
                  <span className="rm-note">
                    首都圏25路線・650駅を地理的位置関係を保って1枚にまとめた拡大縮小対応の路線図です（SVG/PNG保存・印刷対応）。
                  </span>
                </div>
                <div className="rm-downloads" style={{ marginTop: 0 }}>
                  <Link className="rm-dl-btn" style={{ textDecoration: "none" }} href="/yanaka/metro-map">
                    首都圏路線図を開く
                  </Link>
                  <Link className="rm-dl-btn" style={{ textDecoration: "none" }} href="/yanaka/metro-map/compact">
                    コンパクト版を開く
                  </Link>
                  <Link className="rm-dl-btn" style={{ textDecoration: "none" }} href="/yanaka/metro-map/dense">
                    高密度版を開く
                  </Link>
                  <Link className="rm-dl-btn" style={{ textDecoration: "none" }} href="/yanaka/map-3d">
                    首都圏3D路線図を見る
                  </Link>
                </div>
              </div>
            </details>
          </div>
          <div className="rm-group">
            <div className="rm-group-head">
              <h2>全国路線図</h2>
              <span className="en">NATIONWIDE ROUTE MAP</span>
            </div>
            <details className="rm-card" open>
              <summary className="rm-card-summary">
                <span className="rm-line-band"></span>
                <span className="rm-card-title">
                  <span className="rm-line-title">谷鉄 全国路線図</span>
                  <span className="rm-line-en en">NATIONWIDE ROUTE MAP (41 LINES)</span>
                </span>
                <span className="rm-toggle" aria-hidden="true"></span>
              </summary>
              <div className="rm-card-body">
                <div className="rm-legend">
                  <span className="rm-note">
                    全国41路線・延べ1,685駅と主要駅の他社線乗換・直通運転（東急東谷線含む）を1枚にまとめた拡大縮小対応の路線図です（SVG/PNG保存・印刷対応）。
                  </span>
                </div>
                <div className="rm-downloads" style={{ marginTop: 0 }}>
                  <Link className="rm-dl-btn" style={{ textDecoration: "none" }} href="/yanaka/national-map">
                    全国路線図を開く
                  </Link>
                </div>
              </div>
            </details>
          </div>
          <div className="rm-group">
            <div className="rm-group-head">
              <h2>特急・優等列車</h2>
              <span className="en">LIMITED EXPRESS</span>
            </div>
            <details className="rm-card rm-network-card">
              <summary className="rm-card-summary">
                <span className="rm-line-band rm-network-band"></span>
                <span className="rm-card-title">
                  <span className="rm-line-title">谷鉄 特急ネットワーク</span>
                  <span className="rm-line-en en">LIMITED EXPRESS NETWORK</span>
                </span>
                <span className="rm-toggle" aria-hidden="true"></span>
              </summary>
              <div className="rm-card-body">
                <div className="rm-legend">
                  <span className="rm-legend-item">
                    <span className="rm-chip" style={{ borderColor: "#e60012" }}></span>
                    特急ネットワーク
                  </span>
                  <span className="rm-note">
                    特急いずみ・特急讃岐など、特急列車だけをまとめた路線図です。
                  </span>
                </div>
                <Link className="rm-network-link" href="/yanaka/limited-express">
                  特急ネットワーク図を開く
                </Link>
              </div>
            </details>
          </div>
          {lineGroups.map((group) => (
            <div className="rm-group" key={group.title}>
              <div className="rm-group-head">
                <h2>{group.title}</h2>
                <span className="en">{group.en}</span>
              </div>
              {group.lines.map((line) => (
                <details className="rm-card" key={line.id}>
                  <summary className="rm-card-summary">
                    <span className="rm-line-band"></span>
                    <span className="rm-card-title">
                      <span className="rm-line-title">{line.name}</span>
                      <span className="rm-line-en en">{line.nameEn}</span>
                    </span>
                    <span className="rm-toggle" aria-hidden="true"></span>
                  </summary>
                  <div className="rm-card-body">
                    <div className="rm-legend">
                      {line.shape !== "loop" &&
                        line.types.map((t) => (
                          <span className="rm-legend-item" key={t.id}>
                            <span className="rm-chip" style={{ borderColor: t.color }}></span>
                            {t.label.includes("停車") ? t.label : `${t.label}停車駅`}
                          </span>
                        ))}
                      <DistanceNote line={line} />
                      <span className="rm-note">{line.note || rm.note}</span>
                    </div>
                    {/* 路線図(駅数が多いので横スクロール) */}
                    <div className="rm-scroll">
                      {line.shape === "loop" ? (
                        <LoopSvg line={line} />
                      ) : line.shape === "tram" ? (
                        <TramSvg line={line} />
                      ) : (
                        <RouteSvg line={line} />
                      )}
                    </div>
                    <p className="rm-hint">← 横にスクロールできます →</p>
                    <Downloads line={line} />
                  </div>
                </details>
              ))}
            </div>
          ))}
        </section>
      </main>

      <footer>
        谷中日本鉄道株式会社(YNR)は架空の鉄道会社です。実在の鉄道会社・団体とは一切関係ありません。© YANAKA JAPAN RAILWAY (RAIL SIGN NEWS)
      </footer>
    </>
  );
}
