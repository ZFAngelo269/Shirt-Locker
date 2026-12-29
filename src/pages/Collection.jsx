import { useEffect, useState } from 'react'
import { api } from '../api'
import FilterBar from '../components/FilterBar'
import ShirtCard, { seasonLabel } from '../components/ShirtCard'
import ShirtForm from '../components/ShirtForm'

const EMPTY = { sort: 'az', search: '', favorite: '', season: '', size: '', type: '', sleeve: '', color: '', competition: '', audience: '' }

export default function Collection() {
  const [options, setOptions] = useState(null)
  const [shirts, setShirts] = useState([])
  const [filters, setFilters] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null = closed, {} = new shirt, shirt = edit
  const [error, setError] = useState('')
  const [optionsError, setOptionsError] = useState('')

  // the sort order is not a filter, so it doesn't count here
  const filtered = Object.entries(filters).some(([k, v]) => k !== 'sort' && v)

  const load = () =>
    api
      .list(Object.fromEntries(Object.entries(filters).filter(([, v]) => v)))
      .then((data) => { setShirts(data); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))

  useEffect(() => {
    api.options().then(setOptions).catch(() =>
      setOptionsError("Couldn't load the form options. Check that Laravel is running at 127.0.0.1:8000.")
    )
  }, [])

  useEffect(() => {
    const t = setTimeout(load, 250)
    return () => clearTimeout(t)
  }, [filters])

  const remove = async (s) => {
    if (!window.confirm(`Delete the ${s.team} ${seasonLabel(s)} shirt? Any calendar days using it will be cleared too.`)) return
    try { await api.remove(s.id); load() } catch (e) { setError(e.message) }
  }

  const setFav = (id, value) =>
    setShirts((list) => list.map((x) => (x.id === id ? { ...x, is_favorite: value } : x)))

  const toggleFavorite = async (s) => {
    const next = !s.is_favorite
    setFav(s.id, next)
    try {
      await api.setFavorite(s.id, next)
      if (filters.favorite) load() // keep the "Favorites only" view accurate
    } catch (e) {
      setFav(s.id, !next)
      setError(e.message)
    }
  }

  return (
    <>
      <div className="bar">
        <p>{shirts.length} {shirts.length === 1 ? 'shirt' : 'shirts'} {filtered ? 'match your filters' : 'in the collection'}</p>
        <button className="btn save" disabled={!options} onClick={() => setEditing({})}>Add shirt</button>
      </div>

      {(error || optionsError) && <div className="alert">{error || optionsError}</div>}
      {options && (
        <FilterBar options={options} filters={filters} onChange={setFilters} onReset={() => setFilters(EMPTY)} />
      )}

      {loading ? (
        <p className="muted">Loading shirts…</p>
      ) : shirts.length === 0 ? (
        <p className="muted">
          {filters.favorite
            ? 'No favorites match. Tap the heart on a shirt to add one.'
            : filtered
              ? 'No shirts match these filters. Try clearing one.'
              : 'Your locker is empty. Add your first shirt.'}
        </p>
      ) : (
        <div className="grid">
          {shirts.map((s) => (
            <ShirtCard key={s.id} shirt={s} onEdit={setEditing} onDelete={remove} onFavorite={toggleFavorite} />
          ))}
        </div>
      )}

      {editing && options && (
        <ShirtForm
          options={options}
          shirt={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load() }}
        />
      )}
    </>
  )
}
