import { useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import Navigation from './components/Navigation';
import StreamList from './pages/StreamList';
import { About, Cart, Movies } from './pages/ReservedPages';

const storageKey = 'eztechmovie.watchlist.v1';

function readWatchlist() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (Array.isArray(saved)) {
      return saved.filter((item) => item && typeof item.id === 'string'
        && typeof item.title === 'string' && item.title.trim() && typeof item.watched === 'boolean');
    }
  } catch {
    // The list still works in memory when browser storage is unavailable.
  }
  return [];
}

function Layout() {
  return (
    <div className="site">
      <a className="skip-link" href="#main" onClick={(event) => {
        event.preventDefault();
        document.getElementById('main').focus();
      }}>Skip to content</a>
      <Navigation />
      <main id="main" tabIndex="-1"><Outlet /></main>
      <footer className="site-footer">
        <div className="wrap footer-inner"><span className="studio">EZTechMovie</span><span>StreamList</span></div>
      </footer>
    </div>
  );
}

export default function App() {
  const [titles, setTitles] = useState(readWatchlist);
  const [canSave, setCanSave] = useState(true);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(titles));
      setCanSave(true);
    } catch {
      setCanSave(false);
    }
  }, [titles]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<StreamList titles={titles} setTitles={setTitles} canSave={canSave} />} />
        <Route path="movies" element={<Movies />} />
        <Route path="cart" element={<Cart />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
