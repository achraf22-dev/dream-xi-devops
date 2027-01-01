import { useState } from 'react';

export default function Teams({ teams, canSave, saveHint, saving, onSave, onLoad, onDelete }) {
  const [name, setName] = useState('');
  const [confirming, setConfirming] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (await onSave(name.trim())) setName('');
  }

  return (
    <section className="panel" aria-label="Équipes enregistrées">
      <form className="save" onSubmit={submit}>
        <h2>Enregistrer mon onze</h2>
        <div className="save-row">
          <input
            aria-label="Nom de l'équipe"
            placeholder="Nom de l'équipe"
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button type="submit" className="button" disabled={!canSave || saving || name.trim() === ''}>
            Enregistrer
          </button>
        </div>
        {saveHint && <p className="hint">{saveHint}</p>}
      </form>

      <h2>Classement</h2>
      {teams.length === 0 && <p className="empty">Aucune équipe pour le moment. La première sera en tête.</p>}
      <ol className="teams">
        {teams.map((team) => (
          <li key={team.id}>
            <button type="button" className="team" onClick={() => onLoad(team.id)}>
              <b>{team.name}</b>
              <small>{team.formation}, {team.totalPrice} M€</small>
            </button>
            <span className="team-rating">{team.rating.toLocaleString('fr-FR', { minimumFractionDigits: 1 })}</span>
            {confirming === team.id ? (
              <button type="button" className="link is-bad" onClick={() => { setConfirming(null); onDelete(team.id); }}>
                Confirmer
              </button>
            ) : (
              <button type="button" className="link" aria-label={`Supprimer ${team.name}`} onClick={() => setConfirming(team.id)}>
                Supprimer
              </button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
