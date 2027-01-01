// Nécessite un vrai MySQL, configuré par les variables DB_*
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createPool, createSchema, seedPlayers, waitForDatabase } from '../../src/database.js';
import { createRepository } from '../../src/repository.js';
import { players } from '../../src/data/players.js';
import { cheapestSelection } from '../helpers/teams.js';

const pool = createPool();
const repository = createRepository(pool);

before(async () => {
  await waitForDatabase(pool, { logger: { log() {} } });
  await createSchema(pool);
  await seedPlayers(pool);
});
after(() => pool.end());

test('les joueurs sont enregistrés avec leurs postes dans l\'ordre', async () => {
  const all = await repository.listPlayers();
  assert.equal(all.length, players.length);
  assert.equal(all[0].name, 'Lionel Messi');
  assert.deepEqual(all[0].positions, ['RW', 'CF', 'CAM', 'ST']);
});

test('les filtres se combinent et ignorent les accents', async () => {
  const [modric, ...others] = await repository.listPlayers({ search: 'modric' });
  assert.equal(modric.name, 'Luka Modrić');
  assert.equal(others.length, 0);

  for (const [search, name] of [["n'golo", "N'Golo Kanté"], ['LUKASZ', 'Łukasz Piszczek'], ['de br', 'Kevin De Bruyne']]) {
    assert.deepEqual((await repository.listPlayers({ search })).map((p) => p.name), [name]);
  }

  const keepers = await repository.listPlayers({ position: 'GK', league: 'Liga', maxPrice: 60 });
  assert.ok(keepers.length > 0);
  assert.ok(keepers.every((p) => p.positions.includes('GK') && p.league === 'Liga' && p.price <= 60));
  assert.deepEqual(await repository.listPlayers({ search: "' OR 1=1 -- " }), []);
  assert.deepEqual(await repository.listPlayers({ search: '%' }), []);
});

test('une équipe survit au rechargement des joueurs, puis se supprime', async () => {
  const selection = cheapestSelection('4-2-3-1', await repository.listPlayers());
  const id = await repository.saveTeam({
    name: 'Équipe été ⚽', formation: '4-2-3-1', selection, rating: 82.5, totalPrice: 180,
  });
  await seedPlayers(pool);

  const team = await repository.findTeam(id);
  assert.equal(team.name, 'Équipe été ⚽');
  assert.equal(team.rating, 82.5);
  assert.deepEqual(
    Object.fromEntries(Object.entries(team.players).map(([slot, player]) => [slot, player.id])),
    selection,
  );
  assert.ok((await repository.listTeams()).some((row) => row.id === id));
  assert.equal(await repository.deleteTeam(id), true);
  assert.equal(await repository.findTeam(id), null);
});

test('une sauvegarde en échec ne laisse pas d\'équipe vide', async () => {
  const before = (await repository.listTeams()).length;
  await assert.rejects(repository.saveTeam({
    name: 'Cassée', formation: '4-3-3', selection: { GK: 999999 }, rating: 1, totalPrice: 1,
  }));
  assert.equal((await repository.listTeams()).length, before);
});
