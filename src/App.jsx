import { useEffect, useReducer, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import Navigation from './components/Navigation';
import StreamList from './pages/StreamList';
import { About } from './pages/ReservedPages';

import Movies from './pages/Movies';
import Subscriptions from './pages/Subscriptions';
import Cart from './pages/Cart';
import useCart from './useCart';
import { applyEvent, readActivity, storageKey } from './activity';

function Layout({ cartCount }) {
  return (
    <div className="site">
      <a className="skip-link" href="#main" onClick={(event) => {
        event.preventDefault();
        document.getElementById('main').focus();
      }}>Skip to content</a>
      <Navigation cartCount={cartCount} />
      <main id="main" tabIndex="-1"><Outlet /></main>
      <footer className="site-footer">
        <div className="wrap footer-inner"><span className="studio">EZTechMovie</span><span>StreamList</span></div>
      </footer>
    </div>
  );
}

export default function App() {
  const cart = useCart();
  const [state, dispatch] = useReducer((current, action) =>
    action.type === 'reload' ? readActivity() : applyEvent(current, action), null, readActivity);
  function record(type, details = {}) {
    dispatch({ type, ...details, at: new Date().toISOString() });
  }
  useEffect(() => {
    function sync(event) {
      if (event.key === storageKey && event.storageArea === localStorage) dispatch({ type: 'reload' });
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const [canSave, setCanSave] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      setCanSave(true);
    } catch {
      setCanSave(false);
    }
  }, [state]);

  return (
    <Routes>
      <Route element={<Layout cartCount={cart.count} />}>
        <Route index element={<StreamList state={state} record={record} canSave={canSave} />} />
        <Route path="movies" element={<Movies query={state.query} record={record} canSave={canSave} />} />
        <Route path="subscriptions" element={<Subscriptions cart={cart} />} />
        <Route path="cart" element={<Cart cart={cart} />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
