async function request(path, options) {
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error('Le serveur ne répond pas. Réessaie dans un instant.');
  }
  const isJson = response.headers.get('content-type')?.includes('json');
  const body = isJson ? await response.json() : null;
  if (!response.ok) {
    const details = body?.details?.join(' ');
    throw new Error(details || body?.error || 'Le serveur est indisponible pour le moment.');
  }
  return body;
}

export const api = {
  health: () => request('/health'),
  formations: () => request('/formations'),
  players: () => request('/players'),
  teams: () => request('/teams'),
  team: (id) => request(`/teams/${id}`),
  deleteTeam: (id) => request(`/teams/${id}`, { method: 'DELETE' }),
  saveTeam: (team) => request('/teams', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(team),
  }),
};
