import { useMemo, useState } from 'react';
import { isGoat } from '../lib/goat.js';
import { filterPlayers } from '../lib/search.js';
import Shirt from './Shirt.jsx';

const PRICE_STEPS = [25, 50, 100, 150];

export default function Picker({ slot, players, current, selectedIds, remaining, onPick, onRemove, onClose }) {
  const [search, setSearch] = useState('');
  const [club, setClub] = useState('');
  const [price, setPrice] = useState('');

  const clubs = useMemo(
    () => [...new Set(players.map((player) => player.club))].sort((a, b) => a.localeCompare(b, 'fr')),
    [players],
  );
  // Remplacer un joueur libère d'abord son prix
  const affordable = remaining + (current?.price ?? 0);
  const limits = { '': Infinity, budget: affordable };
  const maxPrice = limits[price] ?? Number(price);
  const found = filterPlayers(players, { slot, search, club, maxPrice });

  return (
    <section className="panel picker" aria-label={`Choisir un joueur au poste ${slot.position}`}>
      <header className="panel-head">
        <h2><span className="tag">{slot.position}</span> Choisir un joueur</h2>
        <button type="button" className="link" onClick={onClose}>Fermer</button>
      </header>

      {current && (
        <p className="picker-current">
          <span>En place : <b>{current.name}</b></span>
          <button type="button" className="link is-bad" onClick={onRemove}>Retirer</button>
        </p>
      )}

      <div className="filters">
        <input
          type="search"
          aria-label="Rechercher un joueur"
          placeholder="Rechercher un joueur"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select aria-label="Club" value={club} onChange={(event) => setClub(event.target.value)}>
          <option value="">Tous les clubs</option>
          {clubs.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select aria-label="Prix maximum" value={price} onChange={(event) => setPrice(event.target.value)}>
          <option value="">Tous les prix</option>
          <option value="budget">Dans mon budget</option>
          {PRICE_STEPS.map((step) => <option key={step} value={step}>{step} M€ maximum</option>)}
        </select>
      </div>

      <ul className="players">
        {found.map((player) => {
          const isCurrent = player.id === current?.id;
          const onPitch = selectedIds.has(player.id);
          return (
            <li key={player.id}>
              <button
                type="button"
                className={`player ${isGoat(player) ? 'is-goat' : ''}`}
                disabled={isCurrent}
                onClick={() => onPick(player.id)}
              >
                <Shirt club={player.club} />
                <span className="player-main">
                  <b>{player.name}</b>
                  <small>{player.club}, {player.positions.join(' ')}</small>
                  {onPitch && !isCurrent && <small className="player-note">Déjà sur le terrain : échange les places</small>}
                </span>
                <span className="player-rating">{player.rating}</span>
                <span className={`player-price ${player.price > affordable && !onPitch ? 'is-bad' : ''}`}>{player.price} M€</span>
              </button>
            </li>
          );
        })}
      </ul>
      {found.length === 0 && <p className="empty">Aucun joueur ne correspond. Élargis tes filtres.</p>}
    </section>
  );
}
