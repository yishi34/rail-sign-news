import { getAllDiagrams } from '../../../../data/diagram-registry';
import TokaiDiagramClient from '../TokaiDiagramClient';

export const metadata = {
  title: '架空鉄道 松里線 ダイヤグラム（列車運行図表） | 谷中日本鉄道',
  description:
    '架空鉄道「谷中日本鉄道（YNR）」谷鉄松里線（谷鉄上野〜谷鉄取手〜谷鉄水戸〜城里中央 全88駅・167.5km）の運行ダイヤグラム。',
  alternates: { canonical: '/yanaka/diagram/matsusato' },
};

export default function MatsusatoDiagramPage() {
  return <TokaiDiagramClient diagrams={getAllDiagrams()} initialLine="matsusato" />;
}
