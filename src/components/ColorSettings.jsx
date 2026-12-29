import { useState } from 'react'
import { api } from '../api'
import useColors from '../hooks/useColors'

const HEX_RE = /^#[0-9A-Fa-f]{6}$/

function HexFields({ hex, setHex }) {
  const valid = HEX_RE.test(hex)
  return (
    <>
      <input
        type="color"
        value={valid ? hex : '#000000'}
        onChange={(e) => setHex(e.target.value.toUpperCase())}
        aria-label="Pick color"
        style={{ width: 44, padding: 2 }}
      />
      <input
        value={hex}
        maxLength={7}
        onChange={(e) => setHex(e.target.value)}
        aria-label="Hex code"
        style={{ width: 100 }}
      />
    </>
  )
}

const swatch = (hex) => ({
  width: 20, height: 20, flex: 'none', background: hex, border: '1px solid #888', borderRadius: 4,
})

// Render inside the Settings page: <ColorSettings />
export default function ColorSettings() {
  const { colors, reload } = useColors()

  // add
  const [title, setTitle] = useState('')
  const [hex, setHex] = useState('#000000')
  // edit
  const [editId, setEditId] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [eTitle, setETitle] = useState('')
  const [eHex, setEHex] = useState('#000000')

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const msg = (e) => e.errors?.title?.[0] || e.errors?.hex?.[0] || e.message

  const add = async () => {
    setError('')
    setBusy(true)
    try {
      await api.addColor(title.trim(), hex.toUpperCase())
      setTitle('')
      setHex('#000000')
      await reload()
    } catch (e) {
      setError(msg(e))
    } finally {
      setBusy(false)
    }
  }

  const startEdit = (c) => {
    setError('')
    setConfirmId(null)
    setEditId(c.id)
    setETitle(c.title)
    setEHex(c.hex)
  }

  const saveEdit = async () => {
    setError('')
    setBusy(true)
    try {
      await api.updateColor(editId, eTitle.trim(), eHex.toUpperCase())
      setEditId(null)
      await reload()
    } catch (e) {
      setError(msg(e))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id) => {
    await api.removeColor(id)
    if (editId === id) setEditId(null)
    setConfirmId(null)
    reload()
  }

  return (
    <section>
      <h3>Colors</h3>
      <p className="hint">
        Colors you add here appear in the shirt form's Color dropdown and are used in the Analytics charts.
        Renaming a color also renames it on every shirt that uses it.
      </p>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          placeholder="Color title (e.g. Maroon)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ maxWidth: 220 }}
        />
        <HexFields hex={hex} setHex={setHex} />
        <button className="btn" onClick={add} disabled={busy || !title.trim() || !HEX_RE.test(hex)}>
          Add color
        </button>
      </div>

      {error && <div className="alert">{error}</div>}

      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 8, marginTop: 12 }}>
        {colors.map((c) =>
          editId === c.id ? (
            <li key={c.id} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={swatch(HEX_RE.test(eHex) ? eHex : c.hex)} />
              <input
                value={eTitle}
                onChange={(e) => setETitle(e.target.value)}
                aria-label="Color title"
                style={{ maxWidth: 200 }}
              />
              <HexFields hex={eHex} setHex={setEHex} />
              <button
                className="btn sm"
                onClick={saveEdit}
                disabled={busy || !eTitle.trim() || !HEX_RE.test(eHex)}
              >
                Save
              </button>
              <button className="btn ghost sm" onClick={() => setEditId(null)} disabled={busy}>
                Cancel
              </button>
            </li>
          ) : (
            <li key={c.id} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={swatch(c.hex)} />
              <span style={{ fontWeight: 600 }}>{c.title}</span>
              <code>{c.hex}</code>
              {confirmId === c.id ? (
                <>
                  <span className="hint" role="alert">
                    Delete "{c.title}"?{' '}
                    {c.shirts_count > 0
                      ? `${c.shirts_count} shirt${c.shirts_count === 1 ? '' : 's'} use it and will keep the name but show as grey in Analytics.`
                      : 'No shirts use this color.'}
                  </span>
                  <button className="btn sm" onClick={() => remove(c.id)}>Yes, delete</button>
                  <button className="btn ghost sm" onClick={() => setConfirmId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <button className="btn ghost sm" style={{ marginLeft: 'auto' }} onClick={() => startEdit(c)}>Edit</button>
                  <button className="btn ghost sm" style={{ border: '1px solid #ef4444', color: '#ef4444' }} onClick={() => setConfirmId(c.id)}>Delete</button>
                </>
              )}
            </li>
          )
        )}
      </ul>
    </section>
  )
}
