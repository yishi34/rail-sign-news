import mapData from '../../../../data/map-national-kml.json';
import { buildSchematic } from '../../../../data/metro-schematic';
import SchematicMap from '../SchematicMap';

export const metadata = {
  title: '首都圏路線図 凝縮版 | 谷中日本鉄道',
  alternates: { canonical: '/yanaka/metro-map/condensed' },
};

export default function Page() {
  return <SchematicMap diagram={buildSchematic(mapData.lines, { variant: 'condensed' })} />;
}
