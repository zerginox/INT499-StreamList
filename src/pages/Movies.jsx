import { useEffect, useState } from 'react';

export default function Movies({ query, record, canSave }) {
  const [draft, setDraft] = useState(query);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ movies: [], message: '' });
  useEffect(() => {
    if (!query) {
      setDraft('');
      setResult({ movies: [], message: '' });
      return;
    }
    const controller = new AbortController();
    setResult({ movies: [], message: 'Searching TMDB…' });
    async function search() {
      try {
        const response = await fetch('/api/movies?' + new URLSearchParams({ query }), { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        if (!controller.signal.aborted) setResult({ movies: data.movies,
          message: data.movies.length ? 'Results for “' + query + '”' : 'No movies found for “' + query + '”.' });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ movies: [], message: error.message || 'Search failed. Please try again.' });
      }
    }
    search();
    return () => controller.abort();
  }, [query, attempt]);

  function submit(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    record('search', { value: draft.trim() });
    setAttempt(n => n + 1);
  }

  return <section className="wrap movies-page">
    <title>Movies | StreamList</title>
    <h1>Movies</h1>
    <form className="title-form" onSubmit={submit}>
      <label htmlFor="movie-query">Search TMDB by movie title</label>
      <div className="form-row">
        <input id="movie-query" type="search" value={draft} maxLength={150} required
          onChange={event => setDraft(event.target.value)} placeholder="e.g., Jurassic Park" />
        <button disabled={!draft.trim()}>Search movies</button>
      </div>
    </form>
    {!canSave && <p role="alert">Browser storage is unavailable. This search may be lost on refresh.</p>}
    <p role="status">{result.message}</p>
    <ul className="movie-results">{result.movies.map(movie =>
      <li key={movie.id}>
        <h2>{movie.title}</h2>
        <p className="movie-meta">Released {movie.release_date || '—'} · {movie.vote_count > 0
          ? 'TMDB rating ' + movie.vote_average.toFixed(1) + '/10' : 'No ratings yet'}</p>
        <p>{movie.overview || 'No synopsis available.'}</p>
      </li>
    )}</ul>
    <p className="movie-credit"><a href="https://www.themoviedb.org/"><img width="90" alt="TMDB" src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" /></a> · This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
  </section>;
}
