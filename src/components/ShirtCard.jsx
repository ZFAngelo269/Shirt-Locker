import '../favorites.css'

export const seasonLabel = (s) => {
  const a = Number(s.season_start)
  const b = Number(s.season_end)
  return a === b ? `${a}` : `${a}/${String(b).slice(-2)}`
}

export default function ShirtCard({ shirt, onEdit, onDelete, onFavorite }) {
  const fav = Boolean(shirt.is_favorite)

  return (
    <article className="card">
      <div className="photo">
        <img src={shirt.image_url} alt={`${shirt.team} ${shirt.type} shirt`} loading="lazy" />
        {onFavorite && (
          <button
            className={`fav${fav ? ' on' : ''}`}
            onClick={() => onFavorite(shirt)}
            aria-pressed={fav}
            aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
            title={fav ? 'Remove from favorites' : 'Add to favorites'}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill={fav ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
      <div className="body">
        <span className="season">{seasonLabel(shirt)}</span>
        <h3>{shirt.team}</h3>
        <div className="tags">
          <span>{shirt.brand}</span>
          <span>{shirt.type}</span>
          <span>{shirt.sleeve}</span>
          <span>{shirt.color}</span>
          {shirt.audience && <span>{shirt.audience}</span>}
          {shirt.tournament && <span>{shirt.competition ? `${shirt.competition} · ` : ''}{shirt.tournament}</span>}
          <span>Size {shirt.size}</span>
        </div>
        <div className="actions">
          <button className="btn ghost sm" onClick={() => onEdit(shirt)}>Edit</button>
          <button className="btn danger sm" onClick={() => onDelete(shirt)}>Delete</button>
        </div>
      </div>
    </article>
  )
}
