import mapData from "../../../data/map-3d-kml.json";
import MetroMap from "./MetroMap";

export const metadata = {
  title: "架空鉄道 首都圏3D路線図 | 谷中日本鉄道",
  description: "架空鉄道「谷中日本鉄道（YNR）」の首都圏25路線を空想鉄道No.522953のKMLデータで実地図上に立体表示した3D路線図。",
  alternates: { canonical: "/yanaka/map-3d" },
};

export default function MetroMapPage() {
  return <MetroMap lines={mapData.lines} note={mapData.note} />;
}
