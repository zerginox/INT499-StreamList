import { Link } from 'react-router';
import MaterialIcon from '../components/MaterialIcon';

function ReservedPage({ name }) {
  return (
    <section className="wrap reserved-page">
      <title>{`${name} | StreamList`}</title>
      <h1>{name}</h1>
      <p>Keep a watchlist, find movies and compare EZTechMovie plans. Checkout accepts test cards only. No subscriptions activate here.</p>
      <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      <Link className="return-link" to="/"><MaterialIcon>arrow_back</MaterialIcon> Back to my watchlist</Link>
    </section>
  );
}

export function About() { return <ReservedPage name="About" />; }
