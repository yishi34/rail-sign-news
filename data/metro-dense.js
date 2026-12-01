import { compactAnchors } from './metro-compact.js';

export const denseSheet = { width: 8580, height: 5490 };
export const densePoint = ([x, y]) => [x * 0.89, y * 0.89];

// Keep the interchange core, but use the empty outer quadrants for long runs.
export const denseAnchors = {
  ...compactAnchors,
  asano: { ...compactAnchors.asano, 23: [5800, 2640], 24: [6020, 2640] },
  okumusashi: { ...compactAnchors.okumusashi, 36: [2510, 1564] },
  'sagami-tanzawa': {
    ...compactAnchors['sagami-tanzawa'],
    0: [340, 3170], 14: [560, 4750, [[340, 4530]]],
    30: [2650, 4994, [[1760, 4750], [2120, 4390], [2390, 4390], [2650, 4650]]],
  },
  tokai: {
    ...compactAnchors.tokai,
    49: [null, null, [[8310, 4080], [8970, 4740], [8700, 5010], [6150, 5010]]],
  },
  'zushi-hayama': { 2: [6110, 5320], 6: [7530, 5320] },
  'tako-branch': { 11: [9220, 3970, [[8780, 2840], [9220, 3280]]] },
  matsusato: {
    ...compactAnchors.matsusato,
    30: [8070, 1880], 55: [9260, 1250, [[8720, 2030], [9260, 1490]]],
    67: [8710, 660], 78: [7700, 280], 87: [6110, 260],
  },
};
