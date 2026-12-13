import mapData from '../../../../data/map-national-kml.json';
import { buildSchematic } from '../../../../data/metro-schematic';
import SchematicMap from '../SchematicMap';

export const metadata = {
  title: '首都圏路線図 コンパクト版 | 谷中日本鉄道',
  description: '谷中日本鉄道の首都圏25路線を横長の一枚に収めた路線図。駅名検索・拡大・印刷に対応。',
  alternates: { canonical: '/yanaka/metro-map/compact' },
};

export default function Page() {
  return <SchematicMap diagram={buildSchematic(mapData.lines, { variant: 'compact' })} />;
}
