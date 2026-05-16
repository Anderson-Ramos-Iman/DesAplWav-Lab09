import axios from 'axios'
import MovieSearch from './MovieSearch'

interface MovieDetail {
  Title: string
  Year: string
  Genre: string
  Poster: string
  imdbRating: string
  imdbID: string
  Type: string
  Runtime: string
  Response: 'True' | 'False'
}

const API_KEY = '6beaed9c'

const POPULAR_MOVIE_IDS = [
  'tt0111161', // The Shawshank Redemption
  'tt0468569', // The Dark Knight
  'tt1375666', // Inception
  'tt0133093', // The Matrix
  'tt0109830', // Forrest Gump
  'tt0816692', // Interstellar
  'tt0110912', // Pulp Fiction
  'tt0167260', // LOTR: Return of the King
  'tt0137523', // Fight Club
  'tt0114369', // Se7en
  'tt0120737', // LOTR: Fellowship
  'tt6751668', // Parasite
]

const FALLBACK_POSTER =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450"><rect width="300" height="450" fill="%231f2937"/><text x="150" y="225" font-family="sans-serif" font-size="20" fill="%239ca3af" text-anchor="middle">Sin póster</text></svg>'

async function getPopularMovies(): Promise<MovieDetail[]> {
  const results = await Promise.all(
    POPULAR_MOVIE_IDS.map((id) =>
      axios
        .get<MovieDetail>(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}`)
        .then((res) => res.data)
        .catch(() => null)
    )
  )
  return results.filter(
    (m): m is MovieDetail => m !== null && m.Response === 'True'
  )
}

export const metadata = {
  title: 'Galería de Películas y Series · OMDb',
  description:
    'Galería híbrida SSR + CSR consumiendo la API de OMDb. Películas populares renderizadas en el servidor y búsqueda en tiempo real en el cliente.',
}

export default async function MoviesPage() {
  const popular = await getPopularMovies()

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-black to-zinc-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        {/* HERO */}
        <header className="mb-12 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-amber-300">
            OMDb · SSR + CSR
          </p>
          <h1 className="bg-gradient-to-r from-amber-200 via-amber-400 to-orange-500 bg-clip-text text-5xl font-extrabold leading-tight text-transparent md:text-6xl">
            🎬 Galería de Películas y Series
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-zinc-400 md:text-base">
            Una aplicación híbrida que combina{' '}
            <strong className="text-zinc-200">Server-Side Rendering</strong>{' '}
            para el catálogo destacado y{' '}
            <strong className="text-zinc-200">Client-Side Rendering</strong>{' '}
            para la búsqueda interactiva.
          </p>
        </header>

        {/* SSR SECTION */}
        <section className="mb-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                <h2 className="text-sm font-semibold uppercase tracking-widest text-emerald-300">
                  Destacadas · SSR
                </h2>
              </div>
              <h3 className="mt-1 text-2xl font-bold md:text-3xl">
                Películas populares
              </h3>
              <p className="mt-1 max-w-2xl text-xs text-zinc-500">
                Datos obtenidos en el servidor antes de enviar el HTML →
                excelente SEO y carga inicial rápida. El usuario recibe el
                listado ya renderizado.
              </p>
            </div>
            <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              {popular.length} títulos
            </span>
          </div>

          {popular.length === 0 ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-8 text-center">
              <p className="text-zinc-300">
                No se pudieron cargar las películas populares.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {popular.map((movie) => {
                const poster =
                  movie.Poster && movie.Poster !== 'N/A'
                    ? movie.Poster
                    : FALLBACK_POSTER
                return (
                  <div
                    key={movie.imdbID}
                    className="group relative flex flex-col overflow-hidden rounded-xl bg-zinc-900 shadow-lg ring-1 ring-white/10 transition-all hover:-translate-y-1 hover:ring-emerald-400/40"
                  >
                    <div className="relative aspect-[2/3] overflow-hidden">
                      <img
                        src={poster}
                        alt={movie.Title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-amber-400/95 px-2 py-1 text-xs font-bold text-black shadow-lg">
                          <span>★</span>
                          <span>{movie.imdbRating}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 p-3">
                      <h3 className="line-clamp-2 text-sm font-semibold text-white">
                        {movie.Title}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {movie.Year} · {movie.Runtime}
                      </p>
                      <p className="line-clamp-1 text-[11px] text-zinc-500">
                        {movie.Genre}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* CSR SECTION */}
        <MovieSearch />

        {/* JUSTIFICATION */}
        <section className="mt-16 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl bg-emerald-500/5 p-6 ring-1 ring-emerald-400/20">
            <h3 className="mb-2 text-lg font-bold text-emerald-300">
              ¿Por qué SSR para el listado destacado?
            </h3>
            <ul className="space-y-2 text-sm text-zinc-300">
              <li>
                ✅ Es contenido <strong>estático y compartido</strong> entre
                todos los usuarios.
              </li>
              <li>
                ✅ Mejor <strong>SEO</strong>: los crawlers reciben el HTML
                completo.
              </li>
              <li>
                ✅ <strong>First Contentful Paint</strong> inmediato.
              </li>
              <li>
                ✅ Las <strong>llamadas paralelas</strong> a OMDb se ejecutan
                cerca del backend.
              </li>
            </ul>
          </article>

          <article className="rounded-2xl bg-amber-500/5 p-6 ring-1 ring-amber-400/20">
            <h3 className="mb-2 text-lg font-bold text-amber-300">
              ¿Por qué CSR para la búsqueda y el detalle?
            </h3>
            <ul className="space-y-2 text-sm text-zinc-300">
              <li>
                ✅ La consulta depende del <strong>input del usuario</strong>{' '}
                en tiempo real.
              </li>
              <li>
                ✅ Necesita <strong>interactividad inmediata</strong> sin
                recargar la página.
              </li>
              <li>
                ✅ Permite usar{' '}
                <code className="rounded bg-black/40 px-1 text-amber-300">
                  useState
                </code>{' '}
                /{' '}
                <code className="rounded bg-black/40 px-1 text-amber-300">
                  useEffect
                </code>{' '}
                + debounce.
              </li>
              <li>
                ✅ El modal de detalle se monta dinámicamente bajo demanda.
              </li>
            </ul>
          </article>
        </section>

        <footer className="mt-12 text-center text-xs text-zinc-600">
          Datos cortesía de{' '}
          <a
            href="https://www.omdbapi.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 hover:underline"
          >
            OMDb API
          </a>
        </footer>
      </div>
    </div>
  )
}
