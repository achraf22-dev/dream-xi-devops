// Règles du jeu : aucune dépendance à Express ou à MySQL, donc faciles à tester
export const BUDGET = 1000; // en millions d'euros, soit 1 milliard
export const TEAM_SIZE = 11;
export const NAME_MAX_LENGTH = 40;

// Chaque formation liste ses postes, du gardien vers l'attaque
const LAYOUTS = {
  '4-3-3': 'GK LB CB CB RB CM CDM CM LW ST RW',
  '4-3-3 (faux 9)': 'GK LB CB CB RB CM CDM CM LW CF RW',
  '4-4-2': 'GK LB CB CB RB LM CM CM RM ST ST',
  '4-2-3-1': 'GK LB CB CB RB CDM CDM LW CAM RW ST',
  '4-3-1-2': 'GK LB CB CB RB CM CDM CM CAM CF ST',
  '3-5-2': 'GK CB CB CB LM CM CDM CM RM CF ST',
  '3-4-3': 'GK CB CB CB LM CM CM RM LW ST RW',
};

// Donne un identifiant unique à chaque place : CB, CB → CB1, CB2
function buildSlots(layout) {
  const positions = layout.split(' ');
  const seen = {};
  return positions.map((position) => {
    seen[position] = (seen[position] ?? 0) + 1;
    const repeated = positions.filter((other) => other === position).length > 1;
    return { id: repeated ? `${position}${seen[position]}` : position, position };
  });
}

export const FORMATIONS = new Map(
  Object.entries(LAYOUTS).map(([name, layout]) => [name, buildSlots(layout)]),
);

export const POSITIONS = [
  ...new Set(Object.values(LAYOUTS).flatMap((layout) => layout.split(' '))),
];

export function teamRating(selected) {
  if (selected.length === 0) return 0;
  const sum = selected.reduce((total, player) => total + player.rating, 0);
  return Math.round((sum / selected.length) * 10) / 10;
}

/**
 * Vérifie une équipe.
 * @param formation nom de la formation
 * @param selection objet { identifiant de place : identifiant du joueur }
 * @param playersById Map des joueurs connus
 */
export function checkTeam({ formation, selection, playersById }) {
  const slots = FORMATIONS.get(formation);
  if (!slots) {
    return {
      valid: false,
      errors: ['Formation inconnue.'],
      totalPrice: 0,
      remainingBudget: BUDGET,
      rating: 0,
    };
  }

  const errors = [];
  const selected = [];
  const usedIds = new Set();
  const slotsById = new Map(slots.map((slot) => [slot.id, slot]));

  for (const [slotId, playerId] of Object.entries(selection)) {
    const slot = slotsById.get(slotId);
    const player = playersById.get(playerId);

    if (!slot) {
      errors.push(`La place ${slotId} n'existe pas en ${formation}.`);
    } else if (!player) {
      errors.push(`Joueur inconnu à la place ${slotId}.`);
    } else if (usedIds.has(playerId)) {
      errors.push(`${player.name} est sélectionné plusieurs fois.`);
    } else {
      usedIds.add(playerId);
      selected.push(player);
      if (!player.positions.includes(slot.position)) {
        errors.push(`${player.name} ne joue pas au poste ${slot.position}.`);
      }
    }
  }

  if (selected.length !== TEAM_SIZE) {
    errors.push(`Il faut ${TEAM_SIZE} joueurs différents (actuellement ${selected.length}).`);
  }

  const totalPrice = selected.reduce((total, player) => total + player.price, 0);
  if (totalPrice > BUDGET) {
    errors.push(`Budget dépassé de ${totalPrice - BUDGET} M€.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    totalPrice,
    remainingBudget: BUDGET - totalPrice,
    rating: teamRating(selected),
  };
}
