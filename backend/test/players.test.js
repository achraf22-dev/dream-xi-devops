import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clubs, players, slugify } from '../src/data/players.js';
import { BUDGET, FORMATIONS, POSITIONS, checkTeam } from '../src/rules.js';
import { cheapestSelection } from './helpers/teams.js';

const withIds = players.map((player, index) => ({ ...player, id: index + 1 }));
const playersById = new Map(withIds.map((player) => [player.id, player]));
const find = (name) => withIds.find((player) => player.name === name);

test('Messi est seul au sommet, en note comme en prix', () => {
  const messi = find('Lionel Messi');
  for (const player of withIds.filter((p) => p !== messi)) {
    assert.ok(player.rating < messi.rating, `${player.name} a une note trop haute`);
    assert.ok(player.price < messi.price, `${player.name} a un prix trop haut`);
  }
});

test('chaque joueur est unique et complet', () => {
  assert.equal(new Set(players.map((p) => p.slug)).size, players.length);
  const clubNames = new Set(clubs.map((club) => club.name));
  for (const player of players) {
    assert.match(player.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(clubNames.has(player.club));
    assert.ok(player.positions.length > 0);
    assert.equal(new Set(player.positions).size, player.positions.length, player.name);
    for (const position of player.positions) {
      assert.ok(POSITIONS.includes(position), `${player.name} : poste ${position} inconnu`);
    }
  }
});

test('les prix respectent le palier de la note', () => {
  const tiers = [
    { from: 98, to: 98, min: 250, max: 250 },
    { from: 95, to: 97, min: 160, max: 230 },
    { from: 91, to: 94, min: 85, max: 150 },
    { from: 87, to: 90, min: 45, max: 80 },
    { from: 82, to: 86, min: 15, max: 40 },
  ];
  for (const { name, rating, price } of players) {
    const tier = tiers.find(({ from, to }) => rating >= from && rating <= to);
    assert.ok(tier, `${name} : note ${rating} hors palier`);
    assert.ok(price >= tier.min && price <= tier.max, `${name} : ${rating} pour ${price} M€`);
  }
});

test('le onze de stars dépasse largement le budget', () => {
  const stars = {
    GK: 'Manuel Neuer', LB: 'Marcelo', CB1: 'Sergio Ramos', CB2: 'Thiago Silva', RB: 'Dani Alves',
    LM: 'Andrés Iniesta', CM1: 'Xavi', CM2: 'Luka Modrić', RW: 'Lionel Messi',
    ST: 'Luis Suárez', LW: 'Cristiano Ronaldo',
  };
  const total = Object.values(stars).reduce((sum, name) => sum + find(name).price, 0);
  assert.ok(total > BUDGET * 1.5, `total : ${total} M€`);
});

test('chaque formation reste jouable avec Messi et Ronaldo', () => {
  const [messi, ronaldo] = [find('Lionel Messi'), find('Cristiano Ronaldo')];
  for (const [formation, slots] of FORMATIONS) {
    const selection = cheapestSelection(formation, withIds);
    const attack = slots.filter(({ position }) => ['LW', 'RW', 'ST', 'CF', 'CAM'].includes(position));
    const slotM = attack.find(({ position }) => messi.positions.includes(position));
    const slotR = attack.find((s) => s !== slotM && ronaldo.positions.includes(s.position));
    selection[slotM.id] = messi.id;
    selection[slotR.id] = ronaldo.id;
    const result = checkTeam({ formation, selection, playersById });
    assert.deepEqual(result.errors, [], formation);
  }
});

test('slugify retire accents et ponctuation', () => {
  assert.equal(slugify('Luka Modrić'), 'luka-modric');
  assert.equal(slugify('Łukasz Piszczek'), 'lukasz-piszczek');
  assert.equal(slugify(' % '), '');
  assert.equal(slugify("N'Golo Kanté"), 'ngolo-kante');
});
