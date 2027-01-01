// Logique de composition, sans React. Le backend reste seul juge à l'enregistrement.

export const fits = (player, slot) => player.positions.includes(slot.position);

export function summarize({ slots, selection, playersById, budget }) {
  const misfits = new Set();
  let count = 0;
  let total = 0;
  let ratings = 0;

  for (const slot of slots) {
    const player = playersById.get(selection[slot.id]);
    if (!player) continue;
    count += 1;
    total += player.price;
    ratings += player.rating;
    if (!fits(player, slot)) misfits.add(slot.id);
  }

  return {
    count,
    total,
    misfits,
    remaining: budget - total,
    rating: count === 0 ? 0 : Math.round((ratings / count) * 10) / 10,
    valid: count === slots.length && misfits.size === 0 && total <= budget,
  };
}

// Place un joueur ; s'il est déjà sur le terrain, les deux joueurs échangent leur place
export function placePlayer(selection, slotId, playerId) {
  const next = { ...selection };
  const previousSlot = Object.keys(selection).find((id) => selection[id] === playerId);
  if (previousSlot === slotId) return next;
  if (previousSlot) {
    if (selection[slotId]) next[previousSlot] = selection[slotId];
    else delete next[previousSlot];
  }
  next[slotId] = playerId;
  return next;
}

export function removePlayer(selection, slotId) {
  const next = { ...selection };
  delete next[slotId];
  return next;
}

const MISFIT_COST = 10_000;

function moveCost(player, from, to) {
  const distance = Math.hypot(from.x - to.x, from.y - to.y);
  return distance + (fits(player, to) ? 0 : MISFIT_COST);
}

/**
 * Garde tous les joueurs quand la formation change : d'abord le moins possible de joueurs
 * hors de leur poste, puis les déplacements les plus courts. Le gardien ne bouge jamais.
 * `cost[mask]` est le meilleur coût pour placer les premiers joueurs sur les places de `mask`.
 */
export function changeFormation({ from, to, selection, playersById }) {
  const isKeeper = (slot) => slot.position === 'GK';
  const moving = from.filter((slot) => !isKeeper(slot) && selection[slot.id]);
  const targets = to.filter((slot) => !isKeeper(slot));

  let layer = new Map([[0, { cost: 0, picks: [] }]]);
  for (const slot of moving) {
    const player = playersById.get(selection[slot.id]);
    const next = new Map();
    for (const [mask, { cost, picks }] of layer) {
      targets.forEach((target, index) => {
        const bit = 1 << index;
        if (mask & bit) return;
        const total = cost + moveCost(player, slot, target);
        const known = next.get(mask | bit);
        if (!known || total < known.cost) next.set(mask | bit, { cost: total, picks: [...picks, index] });
      });
    }
    layer = next;
  }

  const [best] = [...layer.values()].sort((a, b) => a.cost - b.cost);
  const result = {};
  const keeperFrom = from.find(isKeeper);
  const keeperTo = to.find(isKeeper);
  if (selection[keeperFrom.id]) result[keeperTo.id] = selection[keeperFrom.id];
  best.picks.forEach((target, index) => {
    result[targets[target].id] = selection[moving[index].id];
  });
  return result;
}
