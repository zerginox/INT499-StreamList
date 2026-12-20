import Cards from './pages/Cards';
import { useEffect, useReducer, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import Navigation from './components/Navigation';
import StreamList from './pages/StreamList';
import { About } from './pages/ReservedPages';

import Movies from './pages/Movies';
import Subscriptions from './pages/Subscriptions';
import Cart from './pages/Cart';
import useCart from './useCart';
import { applyEvent, readActivity, readSyncedActivity, storageKey } from './activity';

function Layout({ cartCount, logout }) {
  return (
    <div className="site">
      <a className="skip-link" href="#main" onClick={(event) => {
        event.preventDefault();
        document.getElementById('main').focus();
      }}>Skip to content</a>
      <Navigation logout={logout} cartCount={cartCount} />
      <main id="main" tabIndex="-1"><Outlet /></main>
      <footer className="site-footer">
        <div className="wrap footer-inner"><span className="studio">EZTechMovie</span><span>StreamList</span></div>
      </footer>
    </div>
  );
}

function activityReducer(current, action) {
  // A change from another tab is already stored. Never write it back.
  if (action.type === 'reload') return { state: action.state, shouldSave: false };
  const state = applyEvent(current.state, action);
  return state === current.state ? current : { state, shouldSave: true };
}

export default function App({user, logout}) {
  const cart = useCart();
  const [{ state, shouldSave }, dispatch] = useReducer(activityReducer, null,
    () => ({ state: readActivity(), shouldSave: true }));
  function record(type, details = {}) {
    dispatch({ type, ...details, at: new Date().toISOString() });
  }
  useEffect(() => {
    function sync(event) {
      // localStorage.clear() reports a null key. Read the latest value in either case.
      if (event.key !== storageKey && event.key !== null) return;
      if (event.storageArea !== localStorage) return;
      dispatch({ type: 'reload', state: readSyncedActivity(event) });
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const [canSave, setCanSave] = useState(true);

  useEffect(() => {
    if (!shouldSave) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      setCanSave(true);
    } catch {
      setCanSave(false);
    }
  }, [state, shouldSave]);

  return (
    <Routes>
      <Route element={<Layout logout={logout} cartCount={cart.count} />}>
        <Route index element={<StreamList state={state} record={record} canSave={canSave} />} />
        <Route path="movies" element={<Movies query={state.query} record={record} canSave={canSave} />} />
        <Route path="subscriptions" element={<Subscriptions cart={cart} />} />
        <Route path="cart" element={<Cart cart={cart} />} />
        <Route path="cards" element={<Cards user={user} cart={cart} />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
