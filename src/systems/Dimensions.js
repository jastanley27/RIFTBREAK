export const DIMENSIONS = [
  { id: 'earthfall', name: 'EARTHFALL', subtitle: 'Ruined human cities', bg: 0x0D1117, accent: 0x00D4FF, enemyBias: ['infantry', 'skirmisher', 'armored'], bossName: 'Siege Walker' },
  { id: 'living', name: 'THE LIVING WORLD', subtitle: 'Hostile alien ecosystem', bg: 0x0A1F14, accent: 0x39FF14, enemyBias: ['skirmisher', 'flying', 'splitter'], bossName: 'Hive Queen' },
  { id: 'machine', name: 'THE MACHINE AGE', subtitle: 'Autonomous war machines', bg: 0x12151A, accent: 0xB8C0CC, enemyBias: ['armored', 'ranged', 'plated'], bossName: 'Prime Fabricator' },
  { id: 'void', name: 'THE VOID', subtitle: 'Unstable reality', bg: 0x100818, accent: 0x7B2CBF, enemyBias: ['phase', 'flying', 'explosive'], bossName: 'Rift Warden' },
  { id: 'origin', name: 'THE ORIGIN', subtitle: 'Source of the invasion', bg: 0x1A0A0A, accent: 0xFF5C00, enemyBias: ['elite', 'armored', 'haste'], bossName: 'Origin Core' }
];
export function getDimension(index) {
  return DIMENSIONS[Math.max(0, Math.min(DIMENSIONS.length - 1, index))];
}
