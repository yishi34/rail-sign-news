import mapData from './map-national-kml.json';
import yanakaData from './yanaka.json';
import { buildTokaiDiagram } from './tokai-diagram';
import { buildOkumusashiDiagram } from './okumusashi-diagram';
import { buildMatsusatoDiagram } from './matsusato-diagram';
import { buildHinotamaDiagram } from './hinotama-diagram';
import { buildTohokuDiagram } from './tohoku-diagram';

/** Build diagram datasets for all supported lines. */
export function getAllDiagrams() {
  return {
    tokai: buildTokaiDiagram(mapData.lines),
    okumusashi: buildOkumusashiDiagram(mapData.lines, yanakaData),
    matsusato: buildMatsusatoDiagram(mapData.lines),
    hinotama: buildHinotamaDiagram(mapData.lines),
    tohoku: buildTohokuDiagram(mapData.lines),
  };
}
