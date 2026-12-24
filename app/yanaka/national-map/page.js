import mapData from '../../../data/map-national-kml.json';
import { buildNationalSchematic } from '../../../data/national-schematic';
import NationalSchematicMap from './NationalSchematicMap';

const lineCount = mapData.lines.length;
const stationCount = mapData.lines.reduce((sum, line) => sum + line.stations.length, 0).toLocaleString('en-US');

export const metadata = {
  title: `架空鉄道 全国路線図（${lineCount}路線・${stationCount}駅） | 谷中日本鉄道`,
  description: `架空鉄道「谷中日本鉄道（YNR）」の全国${lineCount}路線・延べ${stationCount}駅を1枚にまとめた拡大縮小対応の全国路線図（空想鉄道連携・SVG/PNG保存対応）。`,
  alternates: { canonical: '/yanaka/national-map' },
};

export default function Page() {
  const diagram = buildNationalSchematic(mapData.lines);
  return <NationalSchematicMap diagram={diagram} />;
}
