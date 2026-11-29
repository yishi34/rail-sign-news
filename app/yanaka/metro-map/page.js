import mapData from '../../../data/map-3d-kml.json';
import { buildSchematic } from '../../../data/metro-schematic';
import SchematicMap from './SchematicMap';

export const metadata = {
  title: '架空鉄道 首都圏路線図（25路線・650駅） | 谷中日本鉄道',
  description: '架空鉄道「谷中日本鉄道（YNR）」の首都圏25路線・650駅をまとめた拡大縮小対応の首都圏路線図（空想鉄道連携・SVG/PNG保存対応）。',
  alternates: { canonical: '/yanaka/metro-map' },
};

export default function Page() {
  const diagram = buildSchematic(mapData.lines);
  return <SchematicMap diagram={diagram} />;
}
