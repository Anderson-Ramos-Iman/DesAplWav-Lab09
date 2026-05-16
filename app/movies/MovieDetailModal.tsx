'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'

interface MovieRating {
  Source: string
  Value: string
}

interface MovieDetail {
  Title: string
  Year: string
  Rated: string
  Released: string
  Runtime: string
  Genre: string
  Director: string
  Writer: string
  Actors: string
  Plot: string
  Language: string
  Country: string
  Awards: string
  Poster: string
  Ratings: MovieRating[]
  imdbRating: string
  imdbID: string
  Type: string
  totalSeasons?: string
  Response: 'True' | 'False'
  Error?: string
}

interface MovieDetailModalProps {
  imdbID: string | null
  onClose: () => void
}

const API_KEY = '6beaed9c'
const FALLBACK_POSTER =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450"><rect width="300" height="450" fill="%231f2937"/><text x="150" y="225" font-family="sans-serif" font-size="20" fill="%239ca3af" text-anchor="middle">Sin póster</text></svg>'

export default function MovieDetailModal({
  imdbID,
  onClose,
}: MovieDetailModalProps) {
  const [movie, setMovie] = useState<MovieDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!imdbID) return

    let cancelled = false
    const fetchDetail = async () => {
      setLoading(true)
      setError(null)
      setMovie(null)
      try {
        const response = await axios.get<MovieDetail>(
          `https://www.omdbapi.com/?apikey=${API_KEY}&i=${imdbID}&plot=full`
        )
        if (cancelled) return
        if (response.data.Response === 'False') {
          setError(response.data.Error || 'No se pudo obtener el detalle')
        } else {
          setMovie(response.data)
        }
      } catch {
        if (!cancelled) setError('Error de red al cargar el detalle')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchDetail()
    return () => {
      cancelled = true
    }
  }, [imdbID])

  useEffect(() => {
    if (!imdbID) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [imdbID, onClose])

  if (!imdbID) return null

  const poster =
    movie?.Poster && movie.Poster !== 'N/A' ? movie.Poster : FALLBACK_POSTER

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-zinc-900 shadow-2xl ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-amber-400 hover:text-black"
        >
          ✕
        </button>

        {loading && (
          <div className="flex h-96 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-b-4 border-amber-400" />
          </div>
        )}

        {error && (
          <div className="flex h-96 flex-col items-center justify-center gap-2 p-8 text-center">
            <p className="text-2xl">⚠️</p>
            <p className="text-zinc-300">{error}</p>
          </div>
        )}

        {movie && (
          <div className="grid gap-6 p-6 md:grid-cols-[260px_1fr] md:p-8">
            <img
              src={poster}
              alt={movie.Title}
              className="w-full rounded-xl shadow-xl"
            />

            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-3xl font-bold text-white">{movie.Title}</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {movie.Year} · {movie.Rated} · {movie.Runtime} ·{' '}
                  <span className="uppercase">{movie.Type}</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {movie.Genre?.split(', ').map((g) => (
                  <span
                    key={g}
                    className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30"
                  >
                    {g}
                  </span>
                ))}
              </div>

              {movie.Plot && movie.Plot !== 'N/A' && (
                <p className="text-sm leading-relaxed text-zinc-300">
                  {movie.Plot}
                </p>
              )}

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <DetailRow label="Director" value={movie.Director} />
                <DetailRow label="Escritor" value={movie.Writer} />
                <DetailRow label="Reparto" value={movie.Actors} />
                <DetailRow label="Idioma" value={movie.Language} />
                <DetailRow label="País" value={movie.Country} />
                <DetailRow label="Estreno" value={movie.Released} />
                <DetailRow label="Premios" value={movie.Awards} />
                {movie.totalSeasons && (
                  <DetailRow label="Temporadas" value={movie.totalSeasons} />
                )}
              </dl>

              {movie.Ratings?.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {movie.Ratings.map((r) => (
                    <div
                      key={r.Source}
                      className="rounded-lg bg-zinc-800/60 p-3 ring-1 ring-white/5"
                    >
                      <p className="text-xs text-zinc-400">{r.Source}</p>
                      <p className="text-lg font-bold text-amber-300">
                        {r.Value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <a
                href={`https://www.imdb.com/title/${movie.imdbID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex w-fit items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-black transition hover:bg-amber-300"
              >
                Ver en IMDb ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value?: string }) {
  if (!value || value === 'N/A') return null
  return (
    <div className="col-span-2 sm:col-span-1">
      <dt className="text-xs uppercase tracking-wider text-zinc-500">{label}</dt>
      <dd className="text-zinc-200">{value}</dd>
    </div>
  )
}
