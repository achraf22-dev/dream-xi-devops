const euros = (millions) => `${millions.toLocaleString('fr-FR')} M€`;

export default function Scoreboard({ summary, budget, size }) {
  const { count, total, remaining, rating, misfits } = summary;
  const over = remaining < 0;
  return (
    <section className={`board ${over ? 'is-over' : ''}`} aria-label="Bilan de l'équipe">
      <div className="board-cell">
        <span className="board-label">Note</span>
        <strong>{rating.toLocaleString('fr-FR', { minimumFractionDigits: 1 })}</strong>
      </div>
      <div className="board-cell board-budget">
        <span className="board-label">{over ? 'Budget dépassé de' : 'Reste à dépenser'}</span>
        <strong>{euros(Math.abs(remaining))}</strong>
        <progress max={budget} value={Math.min(total, budget)} aria-label="Budget dépensé" />
        <span className="board-note">{euros(total)} dépensés sur {euros(budget)}</span>
      </div>
      <div className="board-cell">
        <span className="board-label">Joueurs</span>
        <strong>{count}/{size}</strong>
        {misfits.size > 0 && <span className="board-note is-bad">{misfits.size} hors poste</span>}
      </div>
    </section>
  );
}
