import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUDGET, FORMATIONS, TEAM_SIZE, checkTeam, teamRating } from '../src/rules.js';

const FORMATION = '4-3-3';
const slots = FORMATIONS.get(FORMATION);

// Un joueur fictif par place, au bon poste
function setup(price = 50) {
  const squad = slots.map(({ position }, i) => ({
    id: i + 1, name: `Joueur ${i + 1}`, positions: [position], rating: 80, price,
  }));
  return {
    formation: FORMATION,
    selection: Object.fromEntries(slots.map(({ id }, i) => [id, i + 1])),
    playersById: new Map(squad.map((player) => [player.id, player])),
  };
}

test('chaque formation a 11 places uniques et un seul gardien', () => {
  for (const [name, places] of FORMATIONS) {
    assert.equal(places.length, TEAM_SIZE, name);
    assert.equal(new Set(places.map((p) => p.id)).size, TEAM_SIZE, name);
    assert.equal(places.filter((p) => p.position === 'GK').length, 1, name);
  }
});

test('accepte une équipe valide', () => {
  assert.deepEqual(checkTeam(setup()), {
    valid: true, errors: [], totalPrice: 550, remainingBudget: 450, rating: 80,
  });
});

test('accepte une équipe pile au budget, refuse 1 M€ de plus', () => {
  const team = setup(0);
  team.playersById.get(1).price = BUDGET;
  assert.equal(checkTeam(team).valid, true);

  team.playersById.get(2).price = 1;
  const result = checkTeam(team);
  assert.deepEqual(result.errors, ['Budget dépassé de 1 M€.']);
  assert.equal(result.remainingBudget, -1);
});

test('refuse une équipe incomplète', () => {
  const team = setup();
  delete team.selection.GK;
  assert.deepEqual(checkTeam(team).errors, ['Il faut 11 joueurs différents (actuellement 10).']);
});

test('refuse un joueur sélectionné deux fois', () => {
  const team = setup();
  team.selection.CB2 = team.selection.CB1;
  const result = checkTeam(team);
  assert.ok(result.errors.some((e) => e.includes('plusieurs fois')));
  assert.equal(result.totalPrice, 500);
});

test('refuse un joueur hors de ses postes', () => {
  const team = setup();
  [team.selection.GK, team.selection.ST] = [team.selection.ST, team.selection.GK];
  const { errors } = checkTeam(team);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /ne joue pas au poste/);
});

test('accepte un joueur à un poste secondaire', () => {
  const team = setup();
  team.playersById.get(team.selection.RW).positions = ['CAM', 'RW'];
  assert.equal(checkTeam(team).valid, true);
});

test('refuse une formation, une place ou un joueur inconnus', () => {
  const team = setup();
  assert.deepEqual(checkTeam({ ...team, formation: '9-0-1' }).errors, ['Formation inconnue.']);
  assert.deepEqual(checkTeam({ ...team, formation: '__proto__' }).errors, ['Formation inconnue.']);

  team.selection.LIBERO = 1;
  team.selection.GK = 999;
  const { errors } = checkTeam(team);
  assert.ok(errors.some((e) => e.includes("LIBERO n'existe pas")));
  assert.ok(errors.some((e) => e.includes('Joueur inconnu à la place GK')));
});

test('la note est la moyenne arrondie à une décimale', () => {
  assert.equal(teamRating([]), 0);
  assert.equal(teamRating([{ rating: 90 }, { rating: 91 }, { rating: 91 }]), 90.7);
});
