import { getAllDiagrams } from '../../../../data/diagram-registry';
import TokaiDiagramClient from '../TokaiDiagramClient';

export const metadata = {
  title: '架空鉄道 東北ライン（谷鉄上野〜谷鉄黒磯） ダイヤグラム（列車運行図表） | 谷中日本鉄道',
  description:
    '架空鉄道「谷中日本鉄道（YNR）」谷鉄東北ライン（谷鉄上野〜谷鉄大宮〜谷鉄宇都宮〜谷鉄黒磯 全45駅・160km）の運行ダイヤグラム。',
  alternates: { canonical: '/yanaka/diagram/tohoku' },
};

export default function TohokuDiagramPage() {
  return <TokaiDiagramClient diagrams={getAllDiagrams()} initialLine="tohoku" />;
}
