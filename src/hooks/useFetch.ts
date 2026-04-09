import { useState, useEffect } from 'react'

interface FetchState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

// Cache global (vive fuera del hook)
const cache = new Map<string, unknown>()

function useFetch<T>(url: string | null) {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  useEffect(() => {
    if (!url) return

    const abortController = new AbortController()

    const fetchWithRetry = async (retries = 2): Promise<T> => {
      try {
        const response = await fetch(url, {
          signal: abortController.signal,
          headers: {
            'User-Agent': 'FoodCartApp/1.0',
          },
        })

        // Retry automático para 503
        if (response.status === 503 && retries > 0) {
          await new Promise((res) => setTimeout(res, 1000))
          return fetchWithRetry(retries - 1)
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        return response.json()
      } catch (err) {
        if (retries > 0) return fetchWithRetry(retries - 1)
        throw err
      }
    }

    const fetchData = async () => {
      // 🧠 1. CACHE (evita requests repetidas)
      if (cache.has(url)) {
        setState({
          data: cache.get(url) as T,
          loading: false,
          error: null,
        })
        return
      }

      // 🧠 2. NO borres data (mejor UX)
      setState((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }))

      try {
        const json = await fetchWithRetry()

        // guardar en cache
        cache.set(url, json)

        setState({
          data: json,
          loading: false,
          error: null,
        })
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: err.message,
          }))
        }
      }
    }

    fetchData()

    return () => abortController.abort()
  }, [url])

  return state
}

export default useFetch
