import { useState } from 'react';
import { Link } from 'react-router';
import { products, money } from '../cart';
import ProductImage from '../components/ProductImage';

export default function Subscriptions({ cart }) {
  const [notice, setNotice] = useState(null);
  async function add(product) {
    const result = await cart.update(product.id, 'add');
    setNotice({ id: product.id, text: result.warning || result.message, warning: Boolean(result.warning) });
  }
  return <div className="wrap shop-page">
    <title>Subscriptions | StreamList</title>
    <div className="shop-heading"><h1>Subscriptions</h1><Link to="/cart" className="shop-link">View cart ({cart.count})</Link></div>
    {!cart.saved && <p className="shop-warning" role="alert">Browser storage is unavailable. Your cart is available for this visit.</p>}
    {[true, false].map(isPlan => <section key={String(isPlan)} className="shop-section" aria-label={isPlan ? 'Subscription plans' : 'Accessories'}>
      <h2>{isPlan ? 'Choose a plan' : 'EZ Tech accessories'}</h2>
      {isPlan && <p className="shop-hint">Choose one subscription per cart.</p>}
      <div className="product-grid">{products.filter(product => product.isPlan === isPlan).map(product =>
        <article className="product-card" key={product.id}>
          <ProductImage product={product} />
          <div className="product-copy"><h3>{product.service}</h3><p>{product.serviceInfo}</p></div>
          <div className="product-actions"><strong>{money(product.cents)}</strong>
            <button type="button" className="shop-primary" aria-label={'Add ' + product.service + ' to cart'} onClick={() => add(product)}>Add to cart</button>
          </div>
          {notice?.id === product.id && <p role={notice.warning ? 'alert' : 'status'} className={notice.warning ? 'shop-warning' : 'shop-success'}>{notice.text}</p>}
        </article>
      )}</div>
    </section>)}
  </div>;
}
