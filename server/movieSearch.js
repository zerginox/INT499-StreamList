export function movieSearch(token, request = fetch) {
  return async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname !== '/api/movies') return next();
    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    };
    if (req.method !== 'GET') return send(405, { error: 'Use GET for movie search.' });
    const query = url.searchParams.get('query')?.trim();
    if (!query || query.length > 150) return send(400, { error: 'Enter a movie title of up to 150 characters.' });
    if (!token) return send(503, { error: 'Movie search needs a TMDB API Read Access Token in .env.local. Restart Vite after saving it.' });
    const upstream = new URL('https://api.themoviedb.org/3/search/movie');
    upstream.search = new URLSearchParams({ query, language: 'en-US', include_adult: 'false' });
    try {
      const response = await request(upstream, {
        headers: { Authorization: 'Bearer ' + token, accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        if ([401, 403].includes(response.status)) return send(502, { error: 'TMDB rejected the configured token. Check .env.local and restart Vite.' });
        if (response.status === 429) return send(429, { error: 'TMDB is busy. Try the search again shortly.' });
        throw new Error('TMDB unavailable');
      }
      const { results } = await response.json();
      const movies = results.map(({ id, title, release_date, overview, vote_average, vote_count }) =>
        ({ id, title, release_date, overview, vote_average, vote_count }));
      send(200, { movies });
    } catch {
      send(502, { error: 'Could not reach TMDB. Please try again.' });
    }
  };
}
