import { isGoat } from '../lib/goat.js';
import Shirt from './Shirt.jsx';

function cardClass({ player, misfit, active }) {
  return [
    'spot',
    player ? 'is-filled' : 'is-empty',
    player && isGoat(player) && 'is-goat',
    misfit && 'is-misfit',
    active && 'is-active',
  ].filter(Boolean).join(' ');
}

function label({ slot, player, misfit }) {
  if (!player) return `${slot.position} : place libre, choisir un joueur`;
  const warning = misfit ? `, hors poste (joue ${player.positions.join(', ')})` : '';
  return `${slot.position} : ${player.name}, note ${player.rating}, ${player.price} M€${warning}`;
}

function Spot({ slot, player, misfit, active, onSelect }) {
  return (
    <button
      type="button"
      className={cardClass({ player, misfit, active })}
      style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
      aria-label={label({ slot, player, misfit })}
      aria-pressed={active}
      data-slot={slot.id}
      onClick={() => onSelect(slot.id)}
    >
      <span className="spot-position">{slot.position}</span>
      {player ? (
        <>
          <span className="spot-rating">{player.rating}</span>
          <Shirt club={player.club} />
          <span className="spot-plate">
            <span className="spot-name">{player.name}</span>
            <span className="spot-price">{player.price} M€</span>
          </span>
        </>
      ) : <span className="spot-plus" aria-hidden="true">+</span>}
    </button>
  );
}

export default function Pitch({ slots, selection, playersById, misfits, activeSlot, onSelect }) {
  return (
    <section className="pitch" aria-label="Terrain">
      <svg className="pitch-lines" viewBox="0 0 100 124" preserveAspectRatio="none" aria-hidden="true">
        <rect x="3" y="2.5" width="94" height="119" />
        <path d="M3 62H97M22 2.5V20H78V2.5M36 2.5V9H64V2.5M22 121.5V104H78V121.5M36 121.5V115H64V121.5M41 20C44 25 56 25 59 20M41 104C44 99 56 99 59 104" />
      </svg>
      <span className="pitch-circle" aria-hidden="true" />
      {slots.map((slot) => (
        <Spot
          key={slot.id}
          slot={slot}
          player={playersById.get(selection[slot.id])}
          misfit={misfits.has(slot.id)}
          active={slot.id === activeSlot}
          onSelect={onSelect}
        />
      ))}
    </section>
  );
}
