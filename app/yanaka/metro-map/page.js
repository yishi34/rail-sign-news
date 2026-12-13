import mapData from '../../../data/map-national-kml.json';
import { buildSchematic } from '../../../data/metro-schematic';
import SchematicMap from './SchematicMap';

export const metadata = {
  title: '架空鉄道 東京近郊（首都圏）路線図（26路線・686駅） | 谷中日本鉄道',
  description: '架空鉄道「谷中日本鉄道（YNR）」の関東近郊26路線・延べ686駅（熱海・軽井沢・草津温泉・黒磯・水戸・多古町まで収録）と東急東谷線・他社線直通をまとめた拡大縮小対応の首都圏路線図。',
  alternates: { canonical: '/yanaka/metro-map' },
};

export default function Page() {
  const diagram = buildSchematic(mapData.lines);
  return <SchematicMap diagram={diagram} />;
}
