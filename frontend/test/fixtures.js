const layout = (text) => {
  const positions = text.split(' ');
  const seen = {};
  return positions.map((position) => {
    seen[position] = (seen[position] ?? 0) + 1;
    const repeated = positions.filter((p) => p === position).length > 1;
    return { id: repeated ? `${position}${seen[position]}` : position, position };
  });
};

export const formations = [
  { name: '4-3-3', slots: layout('GK LB CB CB RB CM CDM CM LW ST RW') },
  { name: '4-4-2', slots: layout('GK LB CB CB RB LM CM CM RM ST ST') },
  { name: '3-5-2', slots: layout('GK CB CB CB LM CM CDM CM RM CF ST') },
];

// 8 joueurs par poste, de tous les prix, plus Messi
const POSITIONS = ['GK', 'LB', 'CB', 'RB', 'CDM', 'CM', 'LM', 'RM', 'LW', 'ST', 'RW', 'CF'];
const PRICES = [15, 22, 37, 48, 61, 88, 120, 165];

export const players = [
  { id: 1, name: 'Lionel Messi', club: 'FC Barcelone', rating: 98, price: 250, positions: ['RW', 'CF', 'CAM', 'ST'] },
  { id: 2, name: 'Luka Modrić', club: 'Real Madrid', rating: 94, price: 142, positions: ['CM', 'CAM', 'CDM'] },
  ...POSITIONS.flatMap((position, row) => PRICES.map((price, column) => ({
    id: 10 + row * 10 + column,
    name: `${position} ${price}`,
    club: column % 2 ? 'Chelsea' : 'Liverpool',
    rating: 82 + column,
    price: price + row,
    positions: [position],
  }))),
];

export const playersById = new Map(players.map((player) => [player.id, player]));
export const idOf = (name) => players.find((player) => player.name === name).id;

// Une équipe valide et bon marché : le premier joueur libre de chaque poste
export function cheapTeam(slots) {
  const used = new Set();
  return Object.fromEntries(slots.map(({ id, position }) => {
    const player = players.find((p) => p.id >= 10 && !used.has(p.id) && p.positions.includes(position));
    used.add(player.id);
    return [id, player.id];
  }));
}
