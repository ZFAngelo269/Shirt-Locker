import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

export default function useColors() {
  const [colors, setColors] = useState([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(
    () =>
      api
        .colors()
        .then(setColors)
        .catch(() => {})
        .finally(() => setLoading(false)),
    []
  )

  useEffect(() => {
    reload()
  }, [reload])

  return { colors, loading, reload }
}
