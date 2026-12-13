import { getAllDiagrams } from '../../../../data/diagram-registry';
import TokaiDiagramClient from '../TokaiDiagramClient';

export const metadata = {
  title: '架空鉄道 東野線・東北ライン（谷鉄東京〜谷鉄上野〜谷鉄黒磯） ダイヤグラム（列車運行図表） | 谷中日本鉄道',
  description:
    '架空鉄道「谷中日本鉄道（YNR）」谷鉄東野線〜東北ライン（谷鉄東京〜谷鉄上野〜谷鉄大宮〜谷鉄宇都宮〜谷鉄黒磯 全48駅・164.2km）の直通運行ダイヤグラム。',
  alternates: { canonical: '/yanaka/diagram/tohoku' },
};

export default function TohokuDiagramPage() {
  return <TokaiDiagramClient diagrams={getAllDiagrams()} initialLine="tohoku" />;
}
