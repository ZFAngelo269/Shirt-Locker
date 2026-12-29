import { useMemo, useState } from 'react'
import { api } from '../api'

const year = new Date().getFullYear()

export default function ShirtForm({ options, shirt, onClose, onSaved }) {
  const editing = Boolean(shirt.id)
  const [f, setF] = useState({
    team: shirt.team ?? '',
    brand: shirt.brand ?? '',
    season_start: shirt.season_start ?? year,
    season_end: shirt.season_end ?? year + 1,
    size: shirt.size ?? '',
    type: shirt.type ?? '',
    sleeve: shirt.sleeve ?? '',
    color: shirt.color ?? '',
    competition: shirt.competition ?? '',
    tournament: shirt.tournament ?? '',
    audience: shirt.audience ?? '',
  })
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : shirt.image_url), [file, shirt])
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const err = (k) => errors[k] && <small className="err">{errors[k][0]}</small>

  const select = (k, label, list) => (
    <label>
      {label}
      <select value={f[k]} onChange={set(k)} required>
        <option value="" disabled>Select…</option>
        {list.map((v) => <option key={v}>{v}</option>)}
      </select>
      {err(k)}
    </label>
  )

  const submit = async (e) => {
    e.preventDefault()
    const fd = new FormData()
    Object.entries(f).forEach(([k, v]) => fd.append(k, v))
    if (file) fd.append('image', file)
    setBusy(true)
    setErrors({})
    try {
      await api.save(fd, shirt.id)
      onSaved()
    } catch (e2) {
      setErrors(Object.keys(e2.errors).length ? e2.errors : { form: [e2.message] })
      setBusy(false)
    }
  }

  return (
    <div className="overlay">
      <form className="modal" onSubmit={submit}>
        <h2>{editing ? 'Edit shirt' : 'Add shirt'}</h2>
        {errors.form && <div className="alert">{errors.form[0]}</div>}

        <label>
          Shirt photo
          {preview && <img className="preview" src={preview} alt="Shirt preview" />}
          <input type="file" accept="image/*" required={!editing} onChange={(e) => setFile(e.target.files[0] || null)} />
          {err('image')}
        </label>

        <div className="two">
          <label>
            Team
            <input value={f.team} onChange={set('team')} required maxLength={100} placeholder="e.g. Ajax" />
            {err('team')}
          </label>
          <label>
            Brand
            <input value={f.brand} onChange={set('brand')} required maxLength={100} placeholder="e.g. Adidas" />
            {err('brand')}
          </label>
        </div>

        <div className="two">
          <label>
            Season start
            <input type="number" min="1880" max="2100" value={f.season_start} onChange={set('season_start')} required />
            {err('season_start')}
          </label>
          <label>
            Season end
            <input type="number" min="1880" max="2100" value={f.season_end} onChange={set('season_end')} required />
            {err('season_end')}
          </label>
        </div>

        <div className="two">
          {select('size', 'Size', options.sizes)}
          {select('type', 'Shirt type', options.types)}
          {select('sleeve', 'Sleeve', options.sleeves)}
          {select('color', 'Color', options.colors)}
        </div>

        <div className="two">
          {select('competition', 'Competition', options.competitions)}
          {select('audience', 'Audience', options.audiences)}
        </div>

        {f.competition && (
          <label>
            Tournament
            <input
              value={f.tournament}
              onChange={set('tournament')}
              required
              maxLength={100}
              list="tournament-suggestions"
              placeholder={f.competition === 'Club' ? 'e.g. Premier League, UEFA Champions League' : 'e.g. FIFA World Cup, UEFA Euro'}
            />
            <datalist id="tournament-suggestions">
              {(options.tournaments || []).map((t) => <option key={t} value={t} />)}
            </datalist>
            {err('tournament')}
          </label>
        )}

        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn save" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add shirt'}</button>
        </div>
      </form>
    </div>
  )
}
