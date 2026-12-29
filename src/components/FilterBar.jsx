export default function FilterBar({ options, filters, onChange, onReset }) {
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value })

  const select = (k, label, list) => (
    <select value={filters[k]} onChange={set(k)} aria-label={label}>
      <option value="">{label}</option>
      {list.map((v) => <option key={v}>{v}</option>)}
    </select>
  )

  return (
    <section className="filters">
      <input
        className="search"
        type="search"
        placeholder="Search by team, brand, type, color or tournament"
        aria-label="Search shirts"
        value={filters.search}
        onChange={set('search')}
      />
      <div className="row">
        <select value={filters.sort} onChange={set('sort')} aria-label="Sort shirts">
          <option value="az">Alphabetical (A–Z)</option>
          <option value="za">Alphabetical (Z–A)</option>
          <option value="season_new">Season (newest first)</option>
          <option value="season_old">Season (oldest first)</option>
        </select>
        <select value={filters.favorite} onChange={set('favorite')} aria-label="Favorites">
          <option value="">All shirts</option>
          <option value="1">Favorites only</option>
        </select>
        <input
          type="number"
          placeholder="Season year"
          aria-label="Season year"
          min="1880"
          max="2100"
          value={filters.season}
          onChange={set('season')}
        />
        {select('size', 'All sizes', options.sizes)}
        {select('type', 'All types', options.types)}
        {select('sleeve', 'All sleeves', options.sleeves)}
        {select('color', 'All colors', options.colors)}
        {select('competition', 'All competitions', options.competitions)}
        {select('audience', 'All audiences', options.audiences)}
        <button className="btn ghost" onClick={onReset}>Clear filters</button>
      </div>
    </section>
  )
}
