import { getAllDiagrams } from '../../../../data/diagram-registry';
import TokaiDiagramClient from '../TokaiDiagramClient';

export const metadata = {
  title: '架空鉄道 檜多摩線 ダイヤグラム（列車運行図表） | 谷中日本鉄道',
  description:
    '架空鉄道「谷中日本鉄道（YNR）」谷鉄檜多摩線（谷鉄八王子〜谷鉄五日市〜神宮寺 全16駅・29.3km）の運行ダイヤグラム。',
  alternates: { canonical: '/yanaka/diagram/hinotama' },
};

export default function HinotamaDiagramPage() {
  return <TokaiDiagramClient diagrams={getAllDiagrams()} initialLine="hinotama" />;
}
