import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSchematic } from '../data/metro-schematic.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mapData = JSON.parse(fs.readFileSync(path.join(root, 'data', 'map-national-kml.json'), 'utf8'));

const diagram = buildSchematic(mapData.lines);
const {
  routes,
  externalRoutes,
  externalThroughLines,
  faintExternalLines,
  routeBadges,
  stations,
  sheet,
  totalStops,
  labelOverlaps,
  labelMarkerHits,
  labelLineHits,
} = diagram;

assert.equal(routes.length, 26, `Expected 26 routes, got ${routes.length}`);
assert.equal(stations.length, 652, `Expected 652 unique nodes, got ${stations.length}`);
assert.equal(totalStops, 686, `Expected 686 total stops, got ${totalStops}`);
assert.equal(routeBadges.length, 27, `Expected 27 route badges, got ${routeBadges.length}`);
assert.equal(externalThroughLines.length, 5, `Expected 5 through-lines, got ${externalThroughLines.length}`);
assert.equal(faintExternalLines.length, 1, `Expected 1 faint external line, got ${faintExternalLines.length}`);

for (const r of [...routes, ...externalRoutes]) {
  for (const [x, y] of r.path) {
    assert(Number.isFinite(x) && Number.isFinite(y), `Non-finite path coord on ${r.id}`);
    assert(x >= 0 && x <= sheet.width && y >= 250 && y <= sheet.height - 300, `Out-of-bounds path coord on ${r.id}: ${x},${y}`);
  }
  for (let i = 1; i < r.path.length; i++) {
    const [x1, y1] = r.path[i - 1];
    const [x2, y2] = r.path[i];
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const isOct = dx < 1e-6 || dy < 1e-6 || Math.abs(dx - dy) < 1e-6;
    assert(isOct, `Non-octilinear segment on ${r.id} step ${i}: (${x1},${y1})->(${x2},${y2})`);
  }
}

assert.equal(labelOverlaps, 0, `Expected 0 label overlaps, got ${labelOverlaps}`);
assert.equal(labelMarkerHits, 0, `Expected 0 label marker hits, got ${labelMarkerHits}`);
assert.equal(labelLineHits, 0, `Expected 0 label line hits, got ${labelLineHits}`);

const routeById = new Map(routes.map((r) => [r.id, r]));
assert.equal(routeById.get('yanaka-line').code, 'YY');
assert.equal(routeById.get('tokai').code, 'YH');
assert.equal(routeById.get('okumusashi').code, 'OM');
assert.equal(routeById.get('musashi').code, 'MS');
assert.equal(routeById.get('hachioji').code, 'HO');
assert.equal(routeById.get('hinotama').code, 'HT');
assert.equal(routeById.get('asano').isTram, true);
assert.equal(routeById.get('gotanda').code, 'G');

const narihira = stations.find((s) => s.id === 'matsusato:2');
assert(narihira && narihira.isMajorPill && narihira.externalTransfers.length > 0, '業平 must be a transfer pill station');
assert(externalThroughLines.some((t) => t.id === 'tokyu-ikegami-through' && t.label === '東急池上線直通'));
assert(externalRoutes.some((r) => r.id === 'tokyu-toya' && r.stops.length === 7));

console.log(`OK: ${routes.length} routes (+1 ext), ${stations.length} stations (${stations.filter((s) => s.isMajorPill).length} pills), ${totalStops} stops, 0 overlaps`);
