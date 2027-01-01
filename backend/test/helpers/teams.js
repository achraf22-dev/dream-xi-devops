import { FORMATIONS } from '../../src/rules.js';

// Remplit une formation avec les joueurs les moins chers
export function cheapestSelection(formation, players) {
  const byPrice = [...players].sort((a, b) => a.price - b.price);
  const used = new Set();
  return Object.fromEntries(
    FORMATIONS.get(formation).map(({ id, position }) => {
      const player = byPrice.find((p) => !used.has(p.id) && p.positions.includes(position));
      used.add(player.id);
      return [id, player.id];
    }),
  );
}
