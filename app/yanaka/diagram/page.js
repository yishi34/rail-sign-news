import mapData from '../../../data/map-national-kml.json';
import yanakaData from '../../../data/yanaka.json';
import { buildTokaiDiagram } from '../../../data/tokai-diagram';
import { buildOkumusashiDiagram } from '../../../data/okumusashi-diagram';
import TokaiDiagramClient from './TokaiDiagramClient';

export const metadata = {
  title: '架空鉄道 東海ライン本線・奥武蔵線 ダイヤグラム（列車運行図表） | 谷中日本鉄道',
  description:
    '架空鉄道「谷中日本鉄道（YNR）」の東海ライン本線（谷鉄東京〜谷鉄大阪梅田）と奥武蔵線（谷鉄横浜〜谷鉄秩父）の運行ダイヤグラム。列車スジと発着時刻を確認できます。',
  alternates: { canonical: '/yanaka/diagram' },
};

export default function Page() {
  const tokai = buildTokaiDiagram(mapData.lines);
  const okumusashi = buildOkumusashiDiagram(mapData.lines, yanakaData);
  return <TokaiDiagramClient diagrams={{ tokai, okumusashi }} initialLine="tokai" />;
}
