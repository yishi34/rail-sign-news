import { Fragment } from "react";
import Link from "next/link";
import yanaka from "../../../data/yanaka.json";

export const metadata = {
  title: "架空鉄道 社史・年表 | 谷中日本鉄道",
  description:
    "架空鉄道「谷中日本鉄道株式会社(YNR)」の創業からの歴史・沿革をまとめた社史年表ページ。",
  alternates: { canonical: "/yanaka/history" },
};

// 1つの枠(時代)の中の、西暦+できごとの並び
function Events({ items }) {
  return (
    <>
      {items.map((e, i) => (
        <div className="ev" key={i}>
          <span className="yr en">{e.year}</span>
          <span className="tx">{e.text}</span>
        </div>
      ))}
    </>
  );
}

function parseYearNum(yearStr) {
  const m = String(yearStr || "").match(/\d+/);
  return m ? Number(m[0]) : 0;
}

// 1つの時代内の出来事を「年」ごとに昇順で並べ、左右の縦位置を揃える
function buildYearRows(company, japan) {
  const byYear = new Map();
  const add = (list, side) => {
    for (const item of list) {
      const yNum = parseYearNum(item.year);
      if (!byYear.has(yNum)) {
        byYear.set(yNum, { yNum, co: [], jp: [] });
      }
      byYear.get(yNum)[side].push(item);
    }
  };
  add(company, "co");
  add(japan, "jp");
  return [...byYear.values()].sort((a, b) => a.yNum - b.yNum);
}

export default function YanakaHistoryPage() {
  const history = yanaka.history;
  const col = history.columns;

  return (
    <>
      <header className="yk-header">
        <div className="station-sign yk-sign">
          <img src={yanaka.page.logo} alt="谷中日本鉄道ロゴマーク" className="yk-logo" />
          <h1>{history.title}</h1>
          <div className="romaji en">{history.en}</div>
          <span className="fiction-label">{yanaka.label}</span>
          <div className="next">
            <Link href="/yanaka">◀ 谷中日本鉄道トップへもどる</Link>
            <span>YN LINE</span>
          </div>
        </div>
      </header>

      <main className="yk-main">
        <section>
          <p className="yk-history-intro">{history.intro}</p>

          <div className="yk-eras">
            <div className="th th-co">{col.company}</div>
            <div className="th th-jp">{col.japan}</div>
            {history.bands.map((band, i) => {
              const rows = buildYearRows(band.company, band.japan);
              return (
                <details className="era-group" open key={i}>
                  <summary className="era-label">
                    <span className="era-caret" aria-hidden="true">▶</span>
                    <span className="era-name">{band.era}</span>
                    <span className="era-count">
                      谷鉄 {band.company.length}件・日本 {band.japan.length}件
                    </span>
                  </summary>
                  <div className="era-grid">
                    {rows.length === 0 ? (
                      <>
                        <div className="era era-co" />
                        <div className="era era-jp" />
                      </>
                    ) : (
                      rows.map((row, rIdx) => {
                        const posClass =
                          rows.length === 1
                            ? "is-single"
                            : rIdx === 0
                              ? "is-first"
                              : rIdx === rows.length - 1
                                ? "is-last"
                                : "is-mid";
                        return (
                          <Fragment key={`${i}-${row.yNum}`}>
                            <div className={`era era-cell era-co ${posClass}`}>
                              <Events items={row.co} />
                            </div>
                            <div className={`era era-cell era-jp ${posClass}`}>
                              <Events items={row.jp} />
                            </div>
                          </Fragment>
                        );
                      })
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      </main>

      <footer>
        谷中日本鉄道株式会社(YNR)は架空の鉄道会社です。実在の鉄道会社・団体とは一切関係ありません。© YANAKA JAPAN RAILWAY (RAIL SIGN NEWS)
      </footer>
    </>
  );
}
