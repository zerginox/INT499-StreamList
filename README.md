# StreamList · Week 3, Assignment 1

StreamList combines a persistent watchlist with a TMDB movie search at `#/movies`.

## Run on Windows

1. Download this branch with **Code → Download ZIP** and extract it. In VS Code open the folder containing `package.json`.
2. With Node.js 24 LTS installed, open **Terminal → New Terminal** and run `npm ci`.
3. Create `.env.local` beside `package.json` (use `.env.example` as the template). Set `TMDB_READ_TOKEN` to your **API Read Access Token** from [TMDB API settings](https://www.themoviedb.org/settings/api). Save the file.
4. Run `npm run dev` and open the address Vite prints. Use the same address on later visits to access the same browser storage.
5. Choose **Movies**, enter a title, and select **Search movies**. Each match displays title, release date, rating, and synopsis. The last submitted query is restored when you return. Current results are requested from TMDB each time.

For a local build check use `npm run build` followed by `npm run preview`. Both local servers provide the search endpoint. A static-only host requires a separate server for that endpoint.

## Development notes

- `server/movieSearch.js` handles requests to `/api/movies`, calls TMDB's v3 movie search, and returns movie fields to React. The bearer token stays on the server. Restart Vite after changing the token.
- `src/pages/Movies.jsx` handles the form, results, and loading, empty, and error states. `src/App.jsx` registers the route and saves activity.
- `src/activity.js` updates titles, watched status, filter, undo information, and last submitted search. Committed actions and their timestamps are saved together with the resulting state in localStorage under `eztechmovie.activity.v1`. Existing Week 2 titles can migrate from sessionStorage when opened in the same tab and origin. Unsaved form edits are temporary.
- To verify persistence, add a title, edit it, mark it watched, and close the browser. Reopen the same local URL and check the title and status. Delete it, refresh, and choose **Undo deletion**.
- Generated dependencies, build artifacts, and local credentials are excluded from Git.

## Visual credits

The cinema photograph is [Red cinema chair by Felix Mooneeram](https://unsplash.com/photos/red-cinema-chair-evlkOfkQ5rE), used under the [Unsplash License](https://unsplash.com/license). Navigation icons are from [Lucide](https://lucide.dev/license). Watchlist controls use the Google Material Icons font installed through Fontsource. DM Sans and Playfair Display are self-hosted through Fontsource and distributed under their included SIL Open Font Licenses.
