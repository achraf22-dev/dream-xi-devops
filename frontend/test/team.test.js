import { describe, expect, test } from 'vitest';
import { withCoordinates } from '../src/lib/layout.js';
import { filterPlayers } from '../src/lib/search.js';
import { surpriseTeam } from '../src/lib/surprise.js';
import { changeFormation, placePlayer, removePlayer, summarize } from '../src/lib/team.js';
import { cheapTeam, formations, idOf, players, playersById } from './fixtures.js';

const slotsOf = (name) => withCoordinates(formations.find((f) => f.name === name).slots);
const budget = 1000;

describe('terrain', () => {
  test('aucune place ne se superpose', () => {
    for (const { name } of formations) {
      const spots = slotsOf(name).map(({ x, y }) => `${x}/${y}`);
      expect(new Set(spots).size, name).toBe(11);
    }
  });
});

describe('bilan de l\'équipe', () => {
  const slots = slotsOf('4-3-3');

  test('additionne les prix et fait la moyenne des notes', () => {
    const selection = { RW: idOf('Lionel Messi'), CM1: idOf('Luka Modrić') };
    const result = summarize({ slots, selection, playersById, budget });
    expect(result).toMatchObject({ count: 2, total: 392, remaining: 608, rating: 96, valid: false });
  });

  test('valide une équipe complète, pas une équipe trop chère ou mal placée', () => {
    const selection = cheapTeam(slots);
    expect(summarize({ slots, selection, playersById, budget }).valid).toBe(true);
    expect(summarize({ slots, selection, playersById, budget: 10 }).valid).toBe(false);

    const swapped = { ...selection, GK: selection.ST, ST: selection.GK };
    const result = summarize({ slots, selection: swapped, playersById, budget });
    expect([...result.misfits]).toEqual(['GK', 'ST']);
    expect(result.valid).toBe(false);
  });

  test('une équipe vide a une note de 0', () => {
    expect(summarize({ slots, selection: {}, playersById, budget }).rating).toBe(0);
  });
});

describe('placement', () => {
  test('échange deux joueurs déjà sur le terrain', () => {
    expect(placePlayer({ ST: 1, RW: 2 }, 'ST', 2)).toEqual({ ST: 2, RW: 1 });
  });
  test('déplace un joueur vers une place vide', () => {
    expect(placePlayer({ RW: 1 }, 'ST', 1)).toEqual({ ST: 1 });
  });
  test('remplace, ne change rien ou retire', () => {
    expect(placePlayer({ ST: 1 }, 'ST', 2)).toEqual({ ST: 2 });
    expect(placePlayer({ ST: 1 }, 'ST', 1)).toEqual({ ST: 1 });
    expect(removePlayer({ ST: 1, RW: 2 }, 'ST')).toEqual({ RW: 2 });
  });
});

describe('changement de formation', () => {
  const change = (from, to, selection) => changeFormation({
    from: slotsOf(from), to: slotsOf(to), selection, playersById,
  });

  test('garde les 11 joueurs et laisse le gardien en place', () => {
    const selection = cheapTeam(slotsOf('4-3-3'));
    const result = change('4-3-3', '3-5-2', selection);
    expect(Object.values(result).sort()).toEqual(Object.values(selection).sort());
    expect(result.GK).toBe(selection.GK);
  });

  test('met le moins possible de joueurs hors de leur poste', () => {
    const selection = cheapTeam(slotsOf('4-3-3'));
    const result = change('4-3-3', '4-4-2', selection);
    const { misfits } = summarize({ slots: slotsOf('4-4-2'), selection: result, playersById, budget });
    // CDM, LW et RW n'existent pas en 4-4-2 : 3 joueurs hors poste, pas un de plus
    expect(misfits.size).toBe(3);
  });

  test('envoie un joueur hors poste à la place la plus proche', () => {
    const result = change('4-3-3', '4-4-2', { LW: idOf('LW 15'), RW: idOf('RW 15') });
    expect(result).toEqual({ ST1: idOf('LW 15'), ST2: idOf('RW 15') });
  });

  test('accepte une équipe vide ou incomplète', () => {
    expect(change('4-3-3', '4-4-2', {})).toEqual({});
    expect(change('4-3-3', '4-4-2', { GK: idOf('GK 15') })).toEqual({ GK: idOf('GK 15') });
  });
});

describe('équipe surprise', () => {
  const slots = slotsOf('4-3-3');

  test('est toujours valide et au plus près du budget', () => {
    for (let i = 0; i < 50; i += 1) {
      const result = summarize({
        slots, selection: surpriseTeam({ slots, players, budget }), playersById, budget,
      });
      expect(result.valid).toBe(true);
      expect(result.total).toBeGreaterThanOrEqual(995);
    }
  });

  test('change à chaque tirage', () => {
    const teams = Array.from({ length: 20 }, () => JSON.stringify(surpriseTeam({ slots, players, budget })));
    expect(new Set(teams).size).toBe(20);
  });

  test('renvoie null si aucune équipe n\'est possible', () => {
    expect(surpriseTeam({ slots, players: players.slice(0, 2), budget })).toBeNull();
    expect(surpriseTeam({ slots, players, budget: 1 })).toBeNull();
  });
});

describe('recherche', () => {
  const slot = { id: 'CM1', position: 'CM' };
  const all = { slot, search: '', club: '', maxPrice: Infinity };

  test('ignore accents et majuscules', () => {
    expect(filterPlayers(players, { ...all, search: ' MODRIC ' }).map((p) => p.name)).toEqual(['Luka Modrić']);
  });
  test('combine poste, club et prix', () => {
    const found = filterPlayers(players, { ...all, club: 'Chelsea', maxPrice: 60 });
    expect(found.map((p) => p.name)).toEqual(['CM 22', 'CM 48']);
  });
});
