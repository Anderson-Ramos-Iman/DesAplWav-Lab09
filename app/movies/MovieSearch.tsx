'use client'

import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import MovieDetailModal from './MovieDetailModal'

interface MovieSearchItem {
  Title: string
  Year: string
  imdbID: string
  Type: string
  Poster: string
}

interface MovieSearchResponse {
  Search?: MovieSearchItem[]
  totalResults?: string
  Response: 'True' | 'False'
  Error?: string
}

type MediaType = '' | 'movie' | 'series' | 'episode'

const API_KEY = '6beaed9c'
const FALLBACK_POSTER =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450"><rect width="300" height="450" fill="%231f2937"/><text x="150" y="225" font-family="sans-serif" font-size="20" fill="%239ca3af" text-anchor="middle">Sin póster</text></svg>'

export default function MovieSearch() {
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('')
  const [type, setType] = useState<MediaType>('')

  const [results, setResults] = useState<MovieSearchItem[]>([])
  const [totalResults, setTotalResults] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const trimmedQuery = useMemo(() => query.trim(), [query])

  useEffect(() => {
    if (trimmedQuery.length < 2) {
      setResults([])
      setTotalResults(0)
      setError(null)
      setHasSearched(false)
      return
    }

    let cancelled = false

    const run = async () => {
      setLoading(true)
      setError(null)
      try {
        const params: Record<string, string> = {
          apikey: API_KEY,
          s: trimmedQuery,
        }
        if (year) params.y = year
        if (type) params.type = type

        const response = await axios.get<MovieSearchResponse>(
          'https://www.omdbapi.com/',
          { params }
        )
        if (cancelled) return
        const data = response.data
        if (data.Response === 'True' && data.Search) {
          setResults(data.Search)
          setTotalResults(parseInt(data.totalResults || '0', 10))
        } else {
          setResults([])
          setTotalResults(0)
          setError(data.Error || 'Sin resultados')
        }
        setHasSearched(true)
      } catch {
        if (!cancelled) {
          setError('Error de red. Intenta de nuevo.')
          setResults([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    const debounceId = setTimeout(run, 400)
    return () => {
      cancelled = true
      clearTimeout(debounceId)
    }
  }, [trimmedQuery, year, type])

  return (
    <section className="rounded-2xl bg-zinc-900/70 p-6 ring-1 ring-white/10 backdrop-blur md:p-8">
      <header className="mb-6 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-amber-400" />
          <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-300">
            Búsqueda en vivo · CSR
          </h2>
        </div>
        <p className="text-xs text-zinc-400">
          Resultados en tiempo real, sin recargar la página. Powered by{' '}
          <code className="text-amber-300">useState</code> +{' '}
          <code className="text-amber-300">useEffect</code> + debounce.
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-[1fr_140px_160px]">
        <div className="relative">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca una película o serie…"
            suppressHydrationWarning
            className="w-full rounded-xl border-2 border-zinc-700 bg-zinc-950 px-4 py-3 pl-11 text-white placeholder-zinc-500 outline-none transition focus:border-amber-400"
          />
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
            🔍
          </span>
        </div>

        <input
          type="number"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="Año"
          min="1900"
          max="2099"
          suppressHydrationWarning
          className="w-full rounded-xl border-2 border-zinc-700 bg-zinc-950 px-4 py-3 text-white placeholder-zinc-500 outline-none transition focus:border-amber-400"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value as MediaType)}
          suppressHydrationWarning
          className="w-full rounded-xl border-2 border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-amber-400"
        >
          <option value="">Todos los tipos</option>
          <option value="movie">Películas</option>
          <option value="series">Series</option>
          <option value="episode">Episodios</option>
        </select>
      </div>

      <div className="mt-6 min-h-[120px]">
        {loading && (
          <div className="flex items-center justify-center gap-3 py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-amber-400" />
            <span className="text-sm text-zinc-400">Buscando…</span>
          </div>
        )}

        {!loading && error && hasSearched && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
            <p className="text-2xl">🎬</p>
            <p className="mt-2 text-sm text-red-200">{error}</p>
          </div>
        )}

        {!loading && !hasSearched && trimmedQuery.length < 2 && (
          <div className="rounded-xl border border-dashed border-zinc-700 p-8 text-center text-sm text-zinc-500">
            Escribe al menos 2 caracteres para iniciar la búsqueda…
          </div>
        )}

        {!loading && results.length > 0 && (
          <>
            <p className="mb-4 text-xs text-zinc-400">
              {totalResults} resultado{totalResults !== 1 ? 's' : ''} ·
              mostrando {results.length}
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {results.map((item) => {
                const poster =
                  item.Poster && item.Poster !== 'N/A'
                    ? item.Poster
                    : FALLBACK_POSTER
                return (
                  <button
                    key={item.imdbID}
                    onClick={() => setSelectedId(item.imdbID)}
                    className="group relative flex flex-col overflow-hidden rounded-xl bg-zinc-900 text-left shadow-lg ring-1 ring-white/10 transition-all hover:-translate-y-1 hover:shadow-amber-500/20 hover:ring-amber-400/40"
                  >
                    <div className="relative aspect-[2/3] overflow-hidden">
                      <img
                        src={poster}
                        alt={item.Title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
                        {item.Type}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 p-3">
                      <h3 className="line-clamp-2 text-sm font-semibold text-white">
                        {item.Title}
                      </h3>
                      <p className="text-xs text-zinc-400">{item.Year}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      <MovieDetailModal
        imdbID={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </section>
  )
}
