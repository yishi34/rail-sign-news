import mapData from '../../../data/map-national-kml.json';
import { buildTokaiDiagram } from '../../../data/tokai-diagram';
import TokaiDiagramClient from './TokaiDiagramClient';

export const metadata = {
  title: '架空鉄道 東海ライン本線 ダイヤグラム（列車運行図表） | 谷中日本鉄道',
  description:
    '架空鉄道「谷中日本鉄道（YNR）」の大動脈・東海ライン本線（谷鉄東京〜谷鉄大阪梅田 全278駅・585km）の運行ダイヤグラム。三大都市圏5分間隔以下・首都圏ピーク2分間隔の列車スジと発着時刻を確認できます。',
  alternates: { canonical: '/yanaka/diagram' },
};

export default function Page() {
  const diagram = buildTokaiDiagram(mapData.lines);
  return <TokaiDiagramClient diagram={diagram} />;
}
