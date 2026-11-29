import mapData from '../../../data/map-national-kml.json';
import { buildNationalSchematic } from '../../../data/national-schematic';
import NationalSchematicMap from './NationalSchematicMap';

export const metadata = {
  title: '架空鉄道 全国路線図（41路線・1,685駅） | 谷中日本鉄道',
  description: '架空鉄道「谷中日本鉄道（YNR）」の全国41路線・延べ1,685駅を1枚にまとめた拡大縮小対応の全国路線図（空想鉄道連携・SVG/PNG保存対応）。',
  alternates: { canonical: '/yanaka/national-map' },
};

export default function Page() {
  const diagram = buildNationalSchematic(mapData.lines);
  return <NationalSchematicMap diagram={diagram} />;
}
