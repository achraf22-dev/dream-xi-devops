// « modric » doit trouver « Modrić », et « ngolo » « N'Golo »
export const normalize = (text) => text
  .replaceAll('ł', 'l')
  .replaceAll('Ł', 'L')
  .normalize('NFD')
  .replaceAll(/[\u0300-\u036f']/g, '')
  .toLowerCase();

export function filterPlayers(players, { slot, search, club, maxPrice }) {
  const term = normalize(search.trim());
  return players.filter((player) => player.positions.includes(slot.position)
    && (club === '' || player.club === club)
    && player.price <= maxPrice
    && normalize(player.name).includes(term));
}
