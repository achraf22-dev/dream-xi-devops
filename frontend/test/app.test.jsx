import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from '../src/App.jsx';
import { cheapTeam, formations, players, playersById } from './fixtures.js';

let saved;
let down;
const reply = (body, status = 200) => new Response(
  status === 204 ? null : JSON.stringify(body),
  { status, headers: status === 204 ? {} : { 'content-type': 'application/json' } },
);

// Faux serveur, avec les mêmes routes que le backend
async function fakeFetch(url, { method = 'GET', body } = {}) {
  if (down) throw new TypeError('réseau coupé');
  const id = Number(url.split('/').at(-1));
  if (url === '/api/health') return reply({ status: 'ok', version: 'test-42' });
  if (url === '/api/formations') return reply({ budget: 1000, teamSize: 11, formations });
  if (url === '/api/players') return reply(players);
  if (url === '/api/teams' && method === 'POST') {
    const team = JSON.parse(body);
    if (team.name === 'refus') return reply({ error: 'Équipe invalide.', details: ['Budget dépassé de 5 M€.'] }, 422);
    saved.push({ ...team, id: saved.length + 1, rating: 84.5, totalPrice: 300 });
    return reply(saved.at(-1), 201);
  }
  if (url === '/api/teams') return reply(saved);
  if (method === 'DELETE') { saved = saved.filter((team) => team.id !== id); return reply(null, 204); }
  const team = saved.find((entry) => entry.id === id);
  return reply({
    ...team,
    players: Object.fromEntries(Object.entries(team.players).map(([slot, pid]) => [slot, playersById.get(pid)])),
  });
}

const spots = () => within(screen.getByRole('region', { name: 'Terrain' })).getAllByRole('button');
const spot = (slotId) => spots().find((button) => button.dataset.slot === slotId);
const filled = () => spots().filter((button) => button.classList.contains('is-filled'));
const click = (name) => userEvent.click(screen.getByRole('button', { name }));

async function start() {
  render(<App />);
  await screen.findByRole('region', { name: 'Terrain' });
}

beforeEach(() => { saved = []; down = false; vi.stubGlobal('fetch', vi.fn(fakeFetch)); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test('affiche un terrain vide et la version déployée', async () => {
  await start();
  expect(spots()).toHaveLength(11);
  expect(filled()).toHaveLength(0);
  expect(screen.getByText(/Version test-42/)).toBeTruthy();
});

test('choisir Messi lui donne la seule carte dorée', async () => {
  await start();
  await userEvent.click(spot('RW'));
  await userEvent.type(screen.getByRole('searchbox'), 'messi');
  await click(/Lionel Messi/);
  expect(spot('RW').classList.contains('is-goat')).toBe(true);
  expect(screen.getByText('750 M€')).toBeTruthy();

  await userEvent.click(spot('CM1'));
  await click(/Luka Modrić/);
  expect(document.querySelectorAll('.pitch .is-goat')).toHaveLength(1);
});

test('la liste ne propose que des joueurs du poste et se filtre', async () => {
  await start();
  await userEvent.click(spot('GK'));
  const list = () => within(screen.getByRole('region', { name: /Choisir un joueur/ })).queryAllByRole('listitem');
  expect(list()).toHaveLength(8);
  await userEvent.selectOptions(screen.getByLabelText('Prix maximum'), '25');
  await userEvent.selectOptions(screen.getByLabelText('Club'), 'Chelsea');
  expect(list()).toHaveLength(1);
  await userEvent.type(screen.getByRole('searchbox'), 'zzz');
  expect(screen.getByText(/Aucun joueur ne correspond/)).toBeTruthy();
  await userEvent.keyboard('{Escape}');
  expect(screen.queryByRole('searchbox')).toBeNull();
});

test('retirer un joueur libère sa place', async () => {
  await start();
  await userEvent.click(spot('GK'));
  await click(/GK 15/);
  await userEvent.click(spot('GK'));
  await click('Retirer');
  expect(filled()).toHaveLength(0);
});

test('surprise remplit le terrain, effacer le vide, annuler le rétablit', async () => {
  await start();
  await click('Surprends-moi');
  expect(filled()).toHaveLength(11);
  const before = filled().map((button) => button.getAttribute('aria-label'));
  await click('Tout effacer');
  expect(filled()).toHaveLength(0);
  await click('Annuler');
  expect(filled().map((button) => button.getAttribute('aria-label'))).toEqual(before);
});

test('changer de formation garde tout le monde, en rouge si hors poste', async () => {
  saved = [{ id: 1, name: 'Base', formation: '4-3-3', players: cheapTeam(formations[0].slots), rating: 82, totalPrice: 250 }];
  await start();
  await click(/^Base/);
  await waitFor(() => expect(filled()).toHaveLength(11));
  await userEvent.selectOptions(screen.getByLabelText('Formation'), '4-4-2');
  expect(filled()).toHaveLength(11);
  expect(document.querySelectorAll('.pitch .is-misfit')).toHaveLength(3);
  expect(spot('GK').classList.contains('is-misfit')).toBe(false);
  expect(screen.getByText(/Replace les joueurs en rouge/)).toBeTruthy();
  await userEvent.type(screen.getByLabelText("Nom de l'équipe"), 'Rouge');
  expect(screen.getByRole('button', { name: 'Enregistrer' }).disabled).toBe(true);
});

test('dépasser le budget passe le panneau en rouge', async () => {
  await start();
  for (const id of ['CB1', 'CB2', 'CM1', 'CM2', 'LW', 'ST', 'RW']) {
    await userEvent.click(spot(id));
    const rows = within(screen.getByRole('region', { name: /Choisir/ })).getAllByRole('listitem');
    // La liste va du moins cher au plus cher : on prend le dernier joueur encore libre
    const free = rows.filter((row) => !row.textContent.includes('Déjà'));
    await userEvent.click(within(free.at(-1)).getByRole('button'));
  }
  expect(screen.getByText('Budget dépassé de')).toBeTruthy();
});

test('enregistrer, puis supprimer après confirmation', async () => {
  await start();
  await click('Surprends-moi');
  await userEvent.type(screen.getByLabelText("Nom de l'équipe"), 'Mon onze');
  await click('Enregistrer');
  await screen.findByText('« Mon onze » est enregistrée.');
  await click('Supprimer Mon onze');
  expect(saved).toHaveLength(1);
  await click('Confirmer');
  await screen.findByText('Équipe supprimée.');
  expect(saved).toHaveLength(0);
});

test('affiche le refus du serveur sans perdre l\'équipe', async () => {
  await start();
  await click('Surprends-moi');
  await userEvent.type(screen.getByLabelText("Nom de l'équipe"), 'refus');
  await click('Enregistrer');
  await screen.findByText('Budget dépassé de 5 M€.');
  expect(filled()).toHaveLength(11);
});

test('propose de réessayer si le serveur est arrêté', async () => {
  down = true;
  render(<App />);
  await screen.findByText(/Le serveur ne répond pas/);
  down = false;
  await click('Réessayer');
  expect(await screen.findByRole('region', { name: 'Terrain' })).toBeTruthy();
});
