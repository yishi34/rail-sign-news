import { getAllDiagrams } from '../../../../data/diagram-registry';
import TokaiDiagramClient from '../TokaiDiagramClient';

export const metadata = {
  title: '架空鉄道 奥武蔵線 ダイヤグラム（列車運行図表） | 谷中日本鉄道',
  description:
    '架空鉄道「谷中日本鉄道（YNR）」谷鉄奥武蔵線（谷鉄横浜〜熊谷・谷鉄秩父 全95駅・153.6km）の時刻表に基づく運行ダイヤグラム。',
  alternates: { canonical: '/yanaka/diagram/okumusashi' },
};

export default function OkumusashiDiagramPage() {
  return <TokaiDiagramClient diagrams={getAllDiagrams()} initialLine="okumusashi" />;
}
