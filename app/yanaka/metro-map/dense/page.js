import mapData from '../../../../data/map-national-kml.json';
import { buildSchematic } from '../../../../data/metro-schematic';
import SchematicMap from '../SchematicMap';

export const metadata = {
  title: '首都圏路線図 高密度版 | 谷中日本鉄道',
  description: '谷中日本鉄道の首都圏25路線・延べ650駅を一枚にまとめた路線名札付きの高密度路線図。',
  alternates: { canonical: '/yanaka/metro-map/dense' },
};

export default function Page() {
  return <SchematicMap diagram={buildSchematic(mapData.lines, { variant: 'dense' })} />;
}
