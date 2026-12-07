import { useEffect, useRef, useState } from 'react';
import { cartKey, changeCart, restoreCart, summarizeCart } from './cart';

function readSavedCart() {
  try { return { rows: restoreCart(localStorage.getItem(cartKey)), saved: true }; }
  catch { return { rows: [], saved: false }; }
}

export default function useCart() {
  const [state, setState] = useState(readSavedCart);
  const latest = useRef(state);
  function publish(next) {
    latest.current = next;
    setState(next);
  }
  useEffect(() => {
    function sync(event) {
      if ((event.key === cartKey || event.key === null) && event.storageArea === localStorage) {
        publish(readSavedCart());
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function update(id, action) {
    function commit() {
      // Use the newest saved cart for each action, even if another tab just changed it.
      const stored = latest.current.saved ? readSavedCart() : latest.current;
      const current = stored.saved ? stored : { rows: latest.current.rows, saved: false };
      const result = changeCart(current.rows, id, action);
      let saved = current.saved;
      if (result.rows !== current.rows) {
        try { localStorage.setItem(cartKey, JSON.stringify(result.rows)); saved = true; }
        catch { saved = false; }
      }
      publish({ rows: result.rows, saved });
      return result;
    }
    if (navigator.locks) return navigator.locks.request(cartKey, commit);
    return Promise.resolve(commit());
  }
  return { ...summarizeCart(state.rows), saved: state.saved, update };
}
