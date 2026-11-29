import { useRef, useState } from 'react';
import { Ticket } from 'lucide-react';
import TitleForm from '../components/TitleForm';
import WatchlistItem from '../components/WatchlistItem';
import MaterialIcon from '../components/MaterialIcon';
import cinemaPhoto from '../assets/cinema.jpg';

const filters = ['All', 'To watch', 'Watched'];

export default function StreamList({ titles, setTitles, canSave }) {
  const [filter, setFilter] = useState('All');
  const [lastRemoved, setLastRemoved] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const undoButton = useRef(null);
  const listHeading = useRef(null);
  const watchedCount = titles.filter((item) => item.watched).length;
  const counts = { All: titles.length, 'To watch': titles.length - watchedCount, Watched: watchedCount };
  const visible = titles.filter((item) => filter === 'All' || item.watched === (filter === 'Watched'));

  function addTitle(title) {
    const id = crypto.getRandomValues(new Uint32Array(4)).join('-');
    setTitles((current) => [...current, { id, title, watched: false }]);
    if (filter === 'Watched') setFilter('All');
  }

  function renameTitle(id, title) {
    setTitles((current) => current.map((item) => item.id === id ? { ...item, title } : item));
    setAnnouncement(`Saved “${title}”.`);
  }

  function toggleWatched(item) {
    setTitles((current) => current.map((entry) => entry.id === item.id ? { ...entry, watched: !entry.watched } : entry));
    setAnnouncement(`“${item.title}” marked as ${item.watched ? 'to watch' : 'watched'}.`);
    if (filter !== 'All') listHeading.current.focus();
  }

  function deleteTitle(item) {
    setLastRemoved({ item, index: titles.findIndex((entry) => entry.id === item.id) });
    setTitles((current) => current.filter((entry) => entry.id !== item.id));
    setAnnouncement(`Deleted “${item.title}”.`);
    requestAnimationFrame(() => undoButton.current?.focus({ preventScroll: true }));
  }

  function undoDelete() {
    const { item, index } = lastRemoved;
    setTitles((current) => [...current.slice(0, index), item, ...current.slice(index)]);
    setLastRemoved(null);
    setFilter('All');
    setAnnouncement(`Restored “${item.title}”.`);
    listHeading.current.focus();
  }

  return (
    <div className="wrap home">
      <title>StreamList | EZTechMovie</title>
      <section className="hero" aria-labelledby="watchlist-heading">
        <img className="hero-photo" src={cinemaPhoto} alt="" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <h1 id="watchlist-heading">Your<br /><em>watchlist.</em></h1>
          <p>What do you want to watch next?</p>
        </div>
        <div className="frame-marks" aria-hidden="true" />
      </section>
      <section className="entry" aria-labelledby="entry-heading">
        <div className="entry-intro">
          <Ticket aria-hidden="true" size={29} strokeWidth={1.5} />
          <h2 id="entry-heading">Add a title</h2>
        </div>
        <TitleForm onTitleSubmit={addTitle} />
      </section>
      <section className="watchlist-panel" aria-labelledby="list-heading">
        <div className="list-bar">
          <h2 id="list-heading" ref={listHeading} tabIndex="-1">My titles</h2>
          <div className="list-filters" role="group" aria-label="Filter titles">
            {filters.map((name) => (
              <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>
                {name} <span>{counts[name]}</span>
              </button>
            ))}
          </div>
        </div>
        {visible.length ? (
          <ul className="watchlist" aria-label="Saved titles">
            {visible.map((item) => (
              <WatchlistItem key={item.id} item={item} onRename={renameTitle}
                onToggle={toggleWatched} onDelete={deleteTitle} />
            ))}
          </ul>
        ) : (
          <p className="empty-list"><MaterialIcon>movie</MaterialIcon>
            {!titles.length ? 'Add your first movie or series above.'
              : filter === 'Watched' ? 'No watched titles yet.' : 'You’ve watched every title on your list.'}
          </p>
        )}
        <div className="list-foot">
          <p className="storage-note">{canSave ? 'Saved in this browser tab.' : 'Browser storage is unavailable. Refreshing will clear this list.'}</p>
          {lastRemoved && <button className="action undo-action" ref={undoButton} onClick={undoDelete}>
            <MaterialIcon>undo</MaterialIcon> Undo deletion
          </button>}
        </div>
        <p className="sr-only" role="status">{announcement}</p>
      </section>
    </div>
  );
}
