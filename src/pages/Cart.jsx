import { useState } from 'react';
import { Link } from 'react-router';
import { ShoppingBag } from 'lucide-react';
import { money } from '../cart';
import ProductImage from '../components/ProductImage';

export default function Cart({ cart }) {
  const [notice, setNotice] = useState('');
  async function change(id, action) {
    const result = await cart.update(id, action);
    setNotice(result.message || result.warning || '');
  }
  return <div className="wrap shop-page">
    <title>Cart | StreamList</title>
    <div className="shop-heading"><h1>Your cart</h1><Link className="shop-link" to="/subscriptions">Browse subscriptions and accessories</Link></div>
    {!cart.saved && <p className="shop-warning" role="alert">Browser storage is unavailable. Your cart is available for this visit.</p>}
    <div className="cart-layout">
      {cart.count ? <ul className="cart-lines" aria-label="Cart items">{cart.lines.map(product => <li key={product.id}>
        <ProductImage product={product} />
        <div className="cart-info"><h2>{product.service}</h2><p>{money(product.cents)} each</p>
          <button type="button" className="remove-item" aria-label={'Remove ' + product.service}
            onClick={() => change(product.id, 'remove')}>Remove</button>
        </div>
        <div className="cart-amount">
          {product.isPlan ? <span className="fixed-quantity">Qty 1 · One plan per cart</span> :
            <div className="quantity-picker" role="group" aria-label={'Quantity for ' + product.service}>
              <button aria-label={'Decrease ' + product.service} disabled={product.quantity <= 1} onClick={() => change(product.id, 'decrease')}>−</button>
              <span>{product.quantity}</span>
              <button aria-label={'Increase ' + product.service} disabled={product.quantity >= product.amount} onClick={() => change(product.id, 'add')}>+</button>
            </div>}
          <strong aria-label="Line total">{money(product.cents * product.quantity)}</strong>
        </div>
      </li>)}</ul> : <div className="empty-cart"><ShoppingBag size={36} strokeWidth={1.4} aria-hidden="true"/>
        <h2>Your cart is empty</h2><Link className="shop-link" to="/subscriptions">Shop the catalog</Link>
      </div>}
      <aside className="cart-summary" aria-label="Order summary"><h2>Order summary</h2>
        <div><span>Items</span><strong>{cart.count}</strong></div>
        <div className="cart-total"><span>Total</span><strong>{money(cart.total)}</strong></div>
        {cart.count > 0 && <Link className="checkout-action" to="/cards">Checkout</Link>}
      </aside>
    </div>
    <p className="shop-hint" role="status">{notice}</p>
  </div>;
}
