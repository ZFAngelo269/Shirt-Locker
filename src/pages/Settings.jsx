import { useEffect, useState } from 'react'
import { api } from '../api'
import ColorSettings from '../components/ColorSettings'

export default function Settings() {
  const [days, setDays] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.settings().then((s) => setDays(s.rewear_days)).catch((e) => setMsg(e.message))
  }, [])

  const save = async (e) => {
    e.preventDefault()
    try {
      const s = await api.saveSettings(Number(days))
      setDays(s.rewear_days)
      setMsg('Saved.')
    } catch (err) {
      setMsg(err.errors?.rewear_days?.[0] || err.message)
    }
  }

  return (
    <>
    <form className="panel" onSubmit={save}>
      <h2>Settings</h2>
      <label>
        Days between wearing the same shirt
        <input
          type="number"
          min="1"
          max="365"
          required
          value={days}
          onChange={(e) => { setDays(e.target.value); setMsg('') }}
        />
      </label>
      <p className="hint">
        On the calendar, you get a warning if you mark the same shirt on days closer together than this.
        You can always continue anyway. Set it to 1 to turn the warning off.
      </p>
      <div className="actions">
        <button className="btn save">Save</button>
        {msg && <span role="status" className="hint">{msg}</span>}
      </div>
    </form>

    <div className="panel">
      <ColorSettings />
    </div>
    </>
  )
}
