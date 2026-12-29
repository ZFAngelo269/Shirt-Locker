import useColors from '../hooks/useColors'

// Replace the Color <select> in the shirt form with this:
// <ColorSelect value={form.color} onChange={(v) => setForm({ ...form, color: v })} />
export default function ColorSelect({ value, onChange, ...rest }) {
  const { colors } = useColors()
  const selected = colors.find((c) => c.title === value)

  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)} {...rest}>
        <option value="">Select color</option>
        {colors.map((c) => (
          <option key={c.id} value={c.title}>
            {c.title}
          </option>
        ))}
        <option value="Others">Others</option>
      </select>
      {selected && (
        <span
          style={{ width: 20, height: 20, flex: 'none', background: selected.hex, border: '1px solid #888', borderRadius: 4 }}
        />
      )}
    </span>
  )
}
