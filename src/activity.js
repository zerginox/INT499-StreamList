export let storageKey = 'eztechmovie.activity.v1';
export function scopeActivity(user) { storageKey = 'eztechmovie.activity.v1.' + user; }
const legacyKey = 'eztechmovie.watchlist.v1';
const empty = { titles: [], filter: 'All', lastRemoved: null, query: '', events: [] };
const validTitle = (item) => item && typeof item.id === 'string' && typeof item.title === 'string'
  && item.title.trim() && typeof item.watched === 'boolean';

export function readActivity({ includeLegacy = true } = {}) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.titles)) {
      const removed = saved.lastRemoved;
      return { titles: saved.titles.filter(validTitle),
        filter: ['All', 'Watched', 'To watch'].includes(saved.filter) ? saved.filter : 'All',
        lastRemoved: validTitle(removed?.item) && Number.isInteger(removed.index) ? removed : null,
        query: typeof saved.query === 'string' ? saved.query : '',
        events: Array.isArray(saved.events) ? saved.events : [] };
    }
    if (!includeLegacy || storageKey.endsWith(".v1") === false) return empty;
    const legacy = JSON.parse(sessionStorage.getItem(legacyKey));
    if (Array.isArray(legacy)) return { ...empty, titles: legacy.filter(validTitle) };
  } catch { /* Blocked or invalid storage still allows an in-memory list. */ }
  return empty;
}

export function readSyncedActivity(event) {
  // A deliberate removal must also survive a refresh in a tab with a Week 2 copy.
  if (event.newValue === null) {
    try { sessionStorage.removeItem(legacyKey); }
    catch { /* This tab may block session storage. */ }
  }
  return readActivity({ includeLegacy: false });
}

export function applyEvent(state, event) {
  const { type, id, value } = event;
  let changes;
  switch (type) {
    case 'add':
      changes = { titles: [...state.titles, { id, title: value, watched: false }],
        filter: state.filter === 'Watched' ? 'All' : state.filter };
      break;
    case 'rename':
      changes = { titles: state.titles.map(t => t.id === id ? { ...t, title: value } : t) };
      break;
    case 'toggle':
      changes = { titles: state.titles.map(t => t.id === id ? { ...t, watched: !t.watched } : t) };
      break;
    case 'delete': {
      const index = state.titles.findIndex(t => t.id === id);
      if (index < 0) return state;
      changes = { lastRemoved: { item: state.titles[index], index }, titles: state.titles.filter(t => t.id !== id) };
      break;
    }
    case 'undo': {
      if (!state.lastRemoved) return state;
      const { item, index } = state.lastRemoved;
      changes = { titles: [...state.titles.slice(0, index), item, ...state.titles.slice(index)], lastRemoved: null, filter: 'All' };
      break;
    }
    case 'filter': changes = { filter: value }; break;
    case 'search': changes = { query: value }; break;
    default: return state;
  }
  return { ...state, ...changes, events: [...state.events, event] };
}
