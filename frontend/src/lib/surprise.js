import { fits } from './team.js';

// Générateur du navigateur, réparti uniformément entre 0 et 1
const secureRandom = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

const MAX_ATTEMPTS = 40;

function randomFill(slots, players, pick) {
  const team = new Map();
  const used = new Set();
  const order = [...slots];
  while (order.length > 0) {
    const [slot] = order.splice(pick(order.length), 1);
    const candidates = players.filter((p) => !used.has(p.id) && fits(p, slot));
    if (candidates.length === 0) return null;
    const player = candidates[pick(candidates.length)];
    used.add(player.id);
    team.set(slot, player);
  }
  return team;
}

// Tous les remplacements d'un seul joueur qui rapprochent du budget sans le dépasser
function improvements(team, players, gap) {
  const used = new Set([...team.values()].map((player) => player.id));
  const swaps = [];
  for (const [slot, current] of team) {
    for (const player of players) {
      const delta = player.price - current.price;
      const helps = gap < 0 ? delta < 0 : delta > 0 && delta <= gap;
      if (helps && !used.has(player.id) && fits(player, slot)) swaps.push([slot, player]);
    }
  }
  return swaps;
}

/**
 * Tire une équipe valide au hasard, puis remplace des joueurs, toujours au hasard,
 * jusqu'à atteindre le budget ou s'arrêter juste en dessous.
 */
export function surpriseTeam({ slots, players, budget, random = secureRandom }) {
  const pick = (length) => Math.floor(random() * length);
  let best = null;
  let bestGap = Infinity;

  for (let attempt = 0; attempt < MAX_ATTEMPTS && bestGap > 0; attempt += 1) {
    const team = randomFill(slots, players, pick);
    if (!team) continue;
    let gap = budget - [...team.values()].reduce((sum, player) => sum + player.price, 0);

    while (gap !== 0) {
      const swaps = improvements(team, players, gap);
      if (swaps.length === 0) break;
      const [slot, player] = swaps[pick(swaps.length)];
      gap -= player.price - team.get(slot).price;
      team.set(slot, player);
    }

    if (gap >= 0 && gap < bestGap) {
      best = team;
      bestGap = gap;
    }
  }

  return best && Object.fromEntries([...best].map(([slot, player]) => [slot.id, player.id]));
}
