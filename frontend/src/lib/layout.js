// Position de chaque place sur le terrain, en pourcentage (0,0 = en haut à gauche, côté attaque)
const HEIGHT = {
  GK: 91, CB: 75, LB: 71, RB: 71, CDM: 59, CM: 46, LM: 42, RM: 42, CAM: 32, LW: 17, RW: 17, CF: 13, ST: 11,
};
const SIDE = { LB: 12, LM: 11, LW: 15, RB: 88, RM: 89, RW: 85 };

// Abscisses des joueurs axiaux, selon leur nombre sur la même ligne
const SPREAD = { 1: [50], 2: [35, 65], 3: [26, 50, 74] };

const rowOf = (position) => (position === 'CF' ? 'ST' : position);

export function withCoordinates(slots) {
  const rows = {};
  for (const { id, position } of slots) {
    if (!(position in SIDE)) (rows[rowOf(position)] ??= []).push(id);
  }
  return slots.map((slot) => {
    const { id, position } = slot;
    if (position in SIDE) return { ...slot, x: SIDE[position], y: HEIGHT[position] };
    const row = rows[rowOf(position)];
    return { ...slot, x: SPREAD[row.length][row.indexOf(id)], y: HEIGHT[position] };
  });
}
