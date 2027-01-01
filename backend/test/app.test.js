import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { createApp } from '../src/app.js';
import { players as data } from '../src/data/players.js';
import { cheapestSelection } from './helpers/teams.js';

const players = data.map((player, index) => ({ ...player, id: index + 1 }));
const idOf = (name) => players.find((player) => player.name === name).id;
const formation = '4-3-3';
const logged = [];
let teams;
let filters;
let failure;
let server;
let base;

// Remplace MySQL : ces tests vérifient l'API seule
const repository = {
  async ping() { if (failure) throw failure; },
  async listPlayers(received) { if (failure) throw failure; filters = received; return players; },
  async findPlayersByIds(ids) { return players.filter((player) => ids.includes(player.id)); },
  async saveTeam(team) { teams.push({ id: teams.length + 1, ...team }); return teams.length; },
  async listTeams() { return teams; },
  async findTeam(id) { return teams.find((team) => team.id === id) ?? null; },
  async deleteTeam(id) {
    const before = teams.length;
    teams = teams.filter((team) => team.id !== id);
    return teams.length < before;
  },
};

async function call(path, { method = 'GET', body, raw } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  const text = await response.text();
  return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : null };
}

const validTeam = () => ({ name: 'Mon onze', formation, players: cheapestSelection(formation, players) });

before(async () => {
  const app = createApp({ repository, version: 'test', logger: { error: (e) => logged.push(e) } });
  server = app.listen(0);
  await new Promise((resolve) => { server.once('listening', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
beforeEach(() => { teams = []; filters = undefined; failure = undefined; logged.length = 0; });

test('GET /api/health indique la version et l\'état de la base', async () => {
  assert.deepEqual((await call('/api/health')).body, { status: 'ok', version: 'test' });
  failure = new Error('base coupée');
  assert.equal((await call('/api/health')).status, 503);
});

test('GET /api/formations donne le budget et les places', async () => {
  const { body } = await call('/api/formations');
  assert.equal(body.budget, 1000);
  assert.equal(body.formations.find((f) => f.name === formation).slots.length, 11);
});

test('GET /api/players transmet les filtres', async () => {
  const { status, body } = await call('/api/players?position=CF&club=FC%20Barcelone&maxPrice=250&search=messi');
  assert.equal(status, 200);
  assert.equal(body.length, players.length);
  assert.deepEqual(filters, {
    position: 'CF', club: 'FC Barcelone', maxPrice: 250, search: 'messi', league: undefined,
  });
});

test('GET /api/players refuse les filtres invalides', async () => {
  for (const query of ['position=XX', 'maxPrice=abc', 'maxPrice=-1', 'club=a&club=b', `search=${'a'.repeat(61)}`]) {
    assert.equal((await call(`/api/players?${query}`)).status, 400, query);
  }
});

test('POST /api/teams/check détaille une équipe incomplète sans échouer', async () => {
  const { status, body } = await call('/api/teams/check', {
    method: 'POST', body: { formation, players: { RW: idOf('Lionel Messi') } },
  });
  assert.equal(status, 200);
  assert.equal(body.valid, false);
  assert.equal(body.totalPrice, 250);
  assert.equal(body.remainingBudget, 750);
});

test('une équipe valide peut être enregistrée, relue puis supprimée', async () => {
  const created = await call('/api/teams', { method: 'POST', body: validTeam() });
  assert.equal(created.status, 201);
  assert.equal(created.headers.get('location'), '/api/teams/1');
  assert.equal((await call('/api/teams')).body.length, 1);
  assert.equal((await call('/api/teams/1')).body.name, 'Mon onze');
  assert.equal((await call('/api/teams/1', { method: 'DELETE' })).status, 204);
  assert.equal((await call('/api/teams/1')).status, 404);
  assert.equal((await call('/api/teams/1', { method: 'DELETE' })).status, 404);
});

test('le prix et la note viennent du serveur, pas du client', async () => {
  await call('/api/teams', { method: 'POST', body: { ...validTeam(), rating: 99, totalPrice: 1 } });
  assert.notEqual(teams[0].rating, 99);
  assert.notEqual(teams[0].totalPrice, 1);
});

test('POST /api/teams refuse une équipe invalide', async () => {
  const team = validTeam();
  delete team.players.GK;
  const { status, body } = await call('/api/teams', { method: 'POST', body: team });
  assert.equal(status, 422);
  assert.equal(body.details.length, 1);
  assert.equal(teams.length, 0);
});

test('POST /api/teams refuse un corps mal formé', async () => {
  const bodies = [
    undefined, {}, { name: 'A', formation }, { name: 'A', formation, players: [] },
    { name: 'A', formation, players: { GK: '1 OR 1=1' } }, { ...validTeam(), name: '  ' },
    { ...validTeam(), name: 'x'.repeat(41) },
  ];
  for (const body of bodies) {
    assert.equal((await call('/api/teams', { method: 'POST', body })).status, 400, JSON.stringify(body));
  }
  assert.equal((await call('/api/teams', { method: 'POST', raw: '{oups' })).status, 400);
});

test('identifiants et routes inconnus', async () => {
  assert.equal((await call('/api/teams/abc')).status, 400);
  assert.equal((await call('/api/inconnu')).status, 404);
});

test('une panne interne ne révèle aucun détail', async () => {
  failure = new Error('mot de passe secret');
  const { status, body } = await call('/api/players');
  assert.equal(status, 500);
  assert.deepEqual(body, { error: 'Erreur interne.' });
  assert.equal(logged.length, 1);
});
