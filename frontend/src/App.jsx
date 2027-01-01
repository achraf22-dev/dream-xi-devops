import { useEffect, useMemo, useState } from 'react';
import Picker from './components/Picker.jsx';
import Pitch from './components/Pitch.jsx';
import Scoreboard from './components/Scoreboard.jsx';
import Teams from './components/Teams.jsx';
import { api } from './lib/api.js';
import { withCoordinates } from './lib/layout.js';
import { surpriseTeam } from './lib/surprise.js';
import { changeFormation, placePlayer, removePlayer, summarize } from './lib/team.js';

function saveHint({ count, misfits, remaining }, size) {
  if (count < size) return `Il manque ${size - count} joueur${size - count > 1 ? 's' : ''}.`;
  if (misfits.size > 0) return 'Replace les joueurs en rouge pour pouvoir enregistrer.';
  if (remaining < 0) return 'Ton équipe dépasse le budget.';
  return '';
}

function Game({ data }) {
  const { budget, teamSize, formations, players, version } = data;
  const [formationName, setFormationName] = useState(formations[0].name);
  const [selection, setSelection] = useState({});
  const [activeSlot, setActiveSlot] = useState(null);
  const [teams, setTeams] = useState(data.teams);
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);

  const playersById = useMemo(() => new Map(players.map((player) => [player.id, player])), [players]);
  const slotsOf = (name) => formations.find((formation) => formation.name === name).slots;
  const slots = slotsOf(formationName);
  const summary = summarize({ slots, selection, playersById, budget });
  const active = slots.find((slot) => slot.id === activeSlot);

  useEffect(() => {
    const close = (event) => { if (event.key === 'Escape') setActiveSlot(null); };
    globalThis.addEventListener('keydown', close);
    return () => globalThis.removeEventListener('keydown', close);
  }, []);

  // Remplace toute l'équipe en gardant de quoi revenir en arrière
  function replaceTeam(next, text) {
    const previous = selection;
    setSelection(next);
    setActiveSlot(null);
    setNotice({
      text,
      undo: Object.keys(previous).length > 0
        ? () => { setSelection(previous); setNotice(null); }
        : null,
    });
  }

  function surprise() {
    const team = surpriseTeam({ slots, players, budget });
    if (team) replaceTeam(team, 'Équipe tirée au hasard.');
    else setNotice({ text: 'Aucune équipe possible avec cette formation.', bad: true });
  }

  function pickFormation(name) {
    setSelection(changeFormation({ from: slots, to: slotsOf(name), selection, playersById }));
    setFormationName(name);
    setActiveSlot(null);
    setNotice(null);
  }

  function pickPlayer(playerId) {
    setSelection(placePlayer(selection, activeSlot, playerId));
    setActiveSlot(null);
    setNotice(null);
  }

  // Lance une action sur le serveur et affiche l'erreur éventuelle
  async function attempt(action) {
    try {
      await action();
      return true;
    } catch (error) {
      setNotice({ text: error.message, bad: true });
      return false;
    }
  }

  async function save(name) {
    setSaving(true);
    const saved = await attempt(async () => {
      await api.saveTeam({ name, formation: formationName, players: selection });
      setTeams(await api.teams());
      setNotice({ text: `« ${name} » est enregistrée.` });
    });
    setSaving(false);
    return saved;
  }

  const load = (id) => attempt(async () => {
    const team = await api.team(id);
    setFormationName(team.formation);
    setSelection(Object.fromEntries(Object.entries(team.players).map(([slot, player]) => [slot, player.id])));
    setActiveSlot(null);
    setNotice({ text: `« ${team.name} » est sur le terrain.` });
  });

  const remove = (id) => attempt(async () => {
    await api.deleteTeam(id);
    setTeams(await api.teams());
    setNotice({ text: 'Équipe supprimée.' });
  });

  return (
    <div className="stadium">
      <header className="top">
        <h1>Dream <span>XI</span></h1>
        <p>Un milliard, onze joueurs, les années 2010.</p>
      </header>

      <Scoreboard summary={summary} budget={budget} size={teamSize} />

      <div className="tools">
        <label>
          Formation
          <select value={formationName} onChange={(event) => pickFormation(event.target.value)}>
            {formations.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <button type="button" className="button" onClick={surprise}>Surprends-moi</button>
        <button
          type="button"
          className="button is-quiet"
          disabled={summary.count === 0}
          onClick={() => replaceTeam({}, 'Terrain vidé.')}
        >
          Tout effacer
        </button>
        <p className={`notice ${notice?.bad ? 'is-bad' : ''}`} role="status">
          {notice?.text}
          {notice?.undo && <button type="button" className="link" onClick={notice.undo}>Annuler</button>}
        </p>
      </div>

      <main className="field">
        <Pitch
          slots={slots}
          selection={selection}
          playersById={playersById}
          misfits={summary.misfits}
          activeSlot={activeSlot}
          onSelect={setActiveSlot}
        />
        <aside className={active ? 'side is-open' : 'side'}>
          {active ? (
            <Picker
              key={active.id}
              slot={active}
              players={players}
              current={playersById.get(selection[active.id])}
              selectedIds={new Set(Object.values(selection))}
              remaining={summary.remaining}
              onPick={pickPlayer}
              onRemove={() => { setSelection(removePlayer(selection, active.id)); setActiveSlot(null); }}
              onClose={() => setActiveSlot(null)}
            />
          ) : (
            <Teams
              teams={teams}
              canSave={summary.valid}
              saveHint={saveHint(summary, teamSize)}
              saving={saving}
              onSave={save}
              onLoad={load}
              onDelete={remove}
            />
          )}
        </aside>
      </main>

      <footer className="foot">Version {version}. Notes et prix inventés pour le jeu.</footer>
    </div>
  );
}

async function loadGame() {
  const [rules, players, teams, health] = await Promise.all([
    api.formations(), api.players(), api.teams(), api.health(),
  ]);
  const formations = rules.formations.map(({ name, slots }) => ({ name, slots: withCoordinates(slots) }));
  return { ...rules, formations, players, teams, version: health.version };
}

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let ignore = false;
    loadGame().then(
      (loaded) => { if (!ignore) { setData(loaded); setError(null); } },
      (failure) => { if (!ignore) setError(failure.message); },
    );
    return () => { ignore = true; };
  }, [tries]);

  if (data) return <Game data={data} />;
  return (
    <div className="loading" role="status">
      <h1>Dream <span>XI</span></h1>
      <p>{error ?? 'Les joueurs entrent sur le terrain…'}</p>
      {error && <button type="button" className="button" onClick={() => setTries(tries + 1)}>Réessayer</button>}
    </div>
  );
}
