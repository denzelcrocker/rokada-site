import { useEffect, useEffectEvent, useState } from 'react'

export function useFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<null | T>,
  deps: unknown[],
) {
  const [data, setData] = useState<null | T>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const fetchLatest = useEffectEvent(fetcher)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setError(false)
      try {
        const result = await fetchLatest(controller.signal)
        if (controller.signal.aborted) return
        setData(result)
        setError(result === null)
      } catch {
        if (controller.signal.aborted) return
        setData(null)
        setError(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    // Begin asynchronously so a dependency change and its cleanup complete first.
    void Promise.resolve().then(() => {
      if (!controller.signal.aborted) return load()
    })
    return () => controller.abort()
    // Callers explicitly declare the values that identify this request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading }
}
