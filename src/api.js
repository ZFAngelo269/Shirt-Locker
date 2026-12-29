async function req(path, opts = {}) {
  const res = await fetch('/api' + path, {
    ...opts,
    headers: { Accept: 'application/json', ...opts.headers },
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw Object.assign(new Error(data.message || 'Something went wrong.'), { errors: data.errors || {} })
  }
  return data
}

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const api = {
  options: () => req('/shirts/options'),
  list: (params) => req('/shirts?' + new URLSearchParams(params)),
  // Laravel can't read multipart PUT bodies, so edits are POSTs with _method=PUT.
  save: (fd, id) => {
    if (id) fd.append('_method', 'PUT')
    return req(id ? `/shirts/${id}` : '/shirts', { method: 'POST', body: fd })
  },
  remove: (id) => req(`/shirts/${id}`, { method: 'DELETE' }),
  setFavorite: (id, favorite) => req(`/shirts/${id}/favorite`, json('PUT', { favorite })),

  // colors
  colors: () => req('/colors'),
  addColor: (title, hex) => req('/colors', json('POST', { title, hex })),
  updateColor: (id, title, hex) => req(`/colors/${id}`, json('PUT', { title, hex })),
  removeColor: (id) => req(`/colors/${id}`, { method: 'DELETE' }),

  // calendar
  wears: (from, to) => req(`/wears?from=${from}&to=${to}`),
  checkWear: (shirt_id, date) => req('/wears/check?' + new URLSearchParams({ shirt_id, date })),
  addWear: (shirt_id, wear_date) => req('/wears', json('POST', { shirt_id, wear_date })),
  removeWear: (id) => req(`/wears/${id}`, { method: 'DELETE' }),

  // settings
  settings: () => req('/settings'),
  saveSettings: (rewear_days) => req('/settings', json('PUT', { rewear_days })),

  // randomizer
  randomPick: (params) => req('/randomizer/pick?' + new URLSearchParams(params)),
  saveExcluded: (excluded) => req('/randomizer/excluded', json('PUT', { excluded })),

  // analytics + export
  analytics: (today, range = 'all') => req('/analytics?' + new URLSearchParams({ today, range })),
  exportUrl: (params) => '/api/export?' + new URLSearchParams(params),
}
