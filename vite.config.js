import { defineConfig, loadEnv } from 'vite';
import { movieSearch } from './server/movieSearch.js';

export default defineConfig(({ mode }) => {
  const token = process.env.TMDB_READ_TOKEN || loadEnv(mode, process.cwd(), 'TMDB_').TMDB_READ_TOKEN;
  const configure = (server) => { server.middlewares.use(movieSearch(token)); };
  return {
    base: './',
    esbuild: { jsx: 'automatic' },
    plugins: [{ name: 'tmdb-search', configureServer: configure, configurePreviewServer: configure }],
  };
});
