import { Link } from 'react-router';
import MaterialIcon from '../components/MaterialIcon';

function ReservedPage({ name }) {
  return (
    <section className="wrap reserved-page">
      <title>{`${name} | StreamList`}</title>
      <h1>{name}</h1>
      <Link className="return-link" to="/"><MaterialIcon>arrow_back</MaterialIcon> Back to my watchlist</Link>
    </section>
  );
}

export function Movies() { return <ReservedPage name="Movies" />; }
export function Cart() { return <ReservedPage name="Cart" />; }
export function About() { return <ReservedPage name="About" />; }
