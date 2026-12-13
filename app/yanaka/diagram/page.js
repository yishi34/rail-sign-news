import { getAllDiagrams } from '../../../data/diagram-registry';
import TokaiDiagramClient from './TokaiDiagramClient';

export const metadata = {
  title: '架空鉄道 東海ライン本線・奥武蔵線・松里線 ダイヤグラム（列車運行図表） | 谷中日本鉄道',
  description:
    '架空鉄道「谷中日本鉄道（YNR）」の東海ライン本線・奥武蔵線・松里線の運行ダイヤグラム。列車スジと発着時刻を確認できます。',
  alternates: { canonical: '/yanaka/diagram' },
};

export default function Page() {
  return <TokaiDiagramClient diagrams={getAllDiagrams()} initialLine="tokai" />;
}
