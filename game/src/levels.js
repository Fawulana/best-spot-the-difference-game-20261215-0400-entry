// levels.js — the four conservatory visits, in rising difficulty.
// Each level re-lights the same glasshouse (dawn, noon, dusk, midnight),
// hides more differences, allows less time, and demands a tighter click.

export const LEVELS = [
  {
    name: 'Level 1 · Dawn Fernery',
    shortName: 'Dawn Fernery',
    tagline: 'First light through the glass — five details are out of place.',
    differences: 5,
    seconds: 150,
    clickRadius: 48,
    hints: 3,
    palette: {
      skyTop: '#f7c98b', skyMid: '#f2a56b', skyLow: '#e8836b',
      hillFar: '#7a9a72', hillNear: '#4c7355',
      glassTint: 'rgba(255,214,160,0.10)', rib: '#3c5a4a',
      floor: '#8a6a4e', floorDark: '#75573f', path: '#cbb59a',
      leafDark: '#2e6b46', leafMid: '#3f8a58', leafLight: '#63b374',
      glow: '#ffd98a', orb: '#fff3c4', orbKind: 'sun',
      panelFrame: '#27473a', ambient: 'rgba(255,190,120,0.06)',
    },
  },
  {
    name: 'Level 2 · Noon Orchid House',
    shortName: 'Noon Orchid House',
    tagline: 'Bright noon, seven tricks among the orchids.',
    differences: 7,
    seconds: 145,
    clickRadius: 44,
    hints: 3,
    palette: {
      skyTop: '#8fd0f2', skyMid: '#bfe6f7', skyLow: '#e8f7ee',
      hillFar: '#8fbf8a', hillNear: '#5d9a66',
      glassTint: 'rgba(190,235,255,0.10)', rib: '#35604e',
      floor: '#96755a', floorDark: '#7f6249', path: '#d8c4a4',
      leafDark: '#2b7a4b', leafMid: '#43a05f', leafLight: '#74c47e',
      glow: '#fff2b0', orb: '#fffbe0', orbKind: 'sun',
      panelFrame: '#1f4d3a', ambient: 'rgba(200,240,255,0.05)',
    },
  },
  {
    name: 'Level 3 · Dusk Palm Court',
    shortName: 'Dusk Palm Court',
    tagline: 'Dusk turns the glass violet — nine differences hide in it.',
    differences: 9,
    seconds: 140,
    clickRadius: 40,
    hints: 3,
    palette: {
      skyTop: '#5b4a8a', skyMid: '#c65d7b', skyLow: '#f2996b',
      hillFar: '#5d6b8a', hillNear: '#3d5a52',
      glassTint: 'rgba(255,170,140,0.10)', rib: '#2e4050',
      floor: '#7d5f4c', floorDark: '#684e3e', path: '#bfa48c',
      leafDark: '#245c3e', leafMid: '#33754e', leafLight: '#4f9a63',
      glow: '#ffc46b', orb: '#ffd9a0', orbKind: 'sun',
      panelFrame: '#2c3550', ambient: 'rgba(255,150,110,0.07)',
    },
  },
  {
    name: 'Level 4 · Midnight Moon Garden',
    shortName: 'Midnight Moon Garden',
    tagline: 'Midnight by lantern light — all twelve, if your eyes hold.',
    differences: 12,
    seconds: 150,
    clickRadius: 36,
    hints: 4,
    palette: {
      skyTop: '#101d42', skyMid: '#1d3263', skyLow: '#2c4a72',
      hillFar: '#2c4460', hillNear: '#1e3a34',
      glassTint: 'rgba(150,190,255,0.08)', rib: '#22384a',
      floor: '#5f5148', floorDark: '#4d423a', path: '#9a8d7c',
      leafDark: '#1d4d36', leafMid: '#276146', leafLight: '#3a7d57',
      glow: '#ffe9a8', orb: '#f4f0d8', orbKind: 'moon',
      panelFrame: '#16283e', ambient: 'rgba(120,160,255,0.08)',
    },
  },
];

export function levelAt(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
