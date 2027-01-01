import express from 'express';
import { BUDGET, FORMATIONS, NAME_MAX_LENGTH, POSITIONS, TEAM_SIZE, checkTeam } from './rules.js';

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(400, 'Identifiant invalide.');
  return id;
}

function textFilter(value, label) {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || value.length > 60) {
    throw new HttpError(400, `Filtre « ${label} » invalide.`);
  }
  return value;
}

function parseFilters(query) {
  const position = textFilter(query.position, 'position');
  if (position && !POSITIONS.includes(position)) throw new HttpError(400, 'Poste inconnu.');

  const price = textFilter(query.maxPrice, 'maxPrice');
  const maxPrice = price === undefined ? undefined : Number(price);
  if (maxPrice !== undefined && (!Number.isSafeInteger(maxPrice) || maxPrice < 0)) {
    throw new HttpError(400, 'Prix maximum invalide.');
  }

  return {
    position,
    maxPrice,
    club: textFilter(query.club, 'club'),
    league: textFilter(query.league, 'league'),
    search: textFilter(query.search, 'search'),
  };
}

function parseTeam(body) {
  const { formation, players } = body ?? {};
  const isObject = typeof players === 'object' && players !== null && !Array.isArray(players);
  if (typeof formation !== 'string' || !isObject) {
    throw new HttpError(400, 'Une formation et une liste de joueurs sont attendues.');
  }
  const ids = Object.values(players);
  if (ids.length > TEAM_SIZE || !ids.every((id) => Number.isSafeInteger(id) && id > 0)) {
    throw new HttpError(400, 'Liste de joueurs invalide.');
  }
  return { formation, selection: players, ids };
}

function parseName(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (name.length === 0 || name.length > NAME_MAX_LENGTH) {
    throw new HttpError(400, `Le nom de l'équipe doit faire entre 1 et ${NAME_MAX_LENGTH} caractères.`);
  }
  return name;
}

export function createApp({ repository, version = 'dev', logger = console }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  async function evaluate(body) {
    const { formation, selection, ids } = parseTeam(body);
    const found = await repository.findPlayersByIds(ids);
    const playersById = new Map(found.map((player) => [player.id, player]));
    return { formation, selection, result: checkTeam({ formation, selection, playersById }) };
  }

  app.get('/api/health', async (req, res) => {
    try {
      await repository.ping();
      res.json({ status: 'ok', version });
    } catch {
      res.status(503).json({ status: 'indisponible', version });
    }
  });

  app.get('/api/formations', (req, res) => {
    res.json({
      budget: BUDGET,
      teamSize: TEAM_SIZE,
      formations: [...FORMATIONS].map(([name, slots]) => ({ name, slots })),
    });
  });

  app.get('/api/players', async (req, res) => {
    res.json(await repository.listPlayers(parseFilters(req.query)));
  });

  app.post('/api/teams/check', async (req, res) => {
    const { result } = await evaluate(req.body);
    res.json(result);
  });

  app.post('/api/teams', async (req, res) => {
    const name = parseName(req.body);
    const { formation, selection, result } = await evaluate(req.body);
    if (!result.valid) throw new HttpError(422, 'Équipe invalide.', result.errors);

    const id = await repository.saveTeam({
      name,
      formation,
      selection,
      rating: result.rating,
      totalPrice: result.totalPrice,
    });
    res.status(201).location(`/api/teams/${id}`).json(await repository.findTeam(id));
  });

  app.get('/api/teams', async (req, res) => {
    res.json(await repository.listTeams());
  });

  app.get('/api/teams/:id', async (req, res) => {
    const team = await repository.findTeam(parseId(req.params.id));
    if (!team) throw new HttpError(404, 'Équipe introuvable.');
    res.json(team);
  });

  app.delete('/api/teams/:id', async (req, res) => {
    const deleted = await repository.deleteTeam(parseId(req.params.id));
    if (!deleted) throw new HttpError(404, 'Équipe introuvable.');
    res.status(204).end();
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Ressource introuvable.' });
  });

  // Express reconnaît un gestionnaire d'erreurs à ses quatre paramètres
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof HttpError) {
      return res.status(error.status).json({ error: error.message, details: error.details });
    }
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ error: 'Requête invalide.' });
    }
    logger.error(error);
    return res.status(500).json({ error: 'Erreur interne.' });
  });

  return app;
}
